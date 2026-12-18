import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import type {
  AccordionItem,
  AtomicSize,
  ColorIntent,
  MagicSidebarGroup,
  MagicSidebarItem,
  MagicSidebarPosition,
  MagicSidebarVariant,
  SidebarOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadgeComponent } from '../../atoms/badge/badge.component';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import { MagicToolTipComponent } from '../../atoms/tool-tip/tool-tip.component';
import type { SignalProps } from '../../core/signal-props';
import {
  MagicAccordionComponent,
  MagicAccordionPanelDirective,
} from '../../molecules/accordion/accordion.component';
import { MagicListItemComponent } from '../../molecules/list-item/list-item.component';

export type {
  MagicSidebarGroup,
  MagicSidebarItem,
  MagicSidebarPosition,
  MagicSidebarVariant,
};

type SidebarSignalInputs = Omit<
  SidebarOrganismProps,
  'onOpenChange' | 'onCollapsedChange' | 'onSelect' | 'onExpandedGroupsChange'
>;

/** Flattened navigation entry with bounded nesting depth. */
export interface FlattenedSidebarEntry {
  readonly item: MagicSidebarItem;
  readonly depth: number;
  readonly key: string;
}

const MAX_NESTING_DEPTH = 4;

function toCssLength(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}

function flattenSidebarItems(
  items: readonly MagicSidebarItem[],
  depth = 0,
  visited = new Set<string>(),
  pathPrefix = '',
): readonly FlattenedSidebarEntry[] {
  if (depth > MAX_NESTING_DEPTH) {
    return [];
  }
  const result: FlattenedSidebarEntry[] = [];
  for (const item of items) {
    if (visited.has(item.id)) {
      continue;
    }
    const nextVisited = new Set(visited);
    nextVisited.add(item.id);
    const key = pathPrefix ? `${pathPrefix}/${item.id}` : item.id;
    result.push({ item, depth, key });
    if (item.children && item.children.length > 0 && depth < MAX_NESTING_DEPTH) {
      result.push(
        ...flattenSidebarItems(item.children, depth + 1, nextVisited, key),
      );
    }
  }
  return result;
}

/**
 * Angular 22 Material 3 standalone implementation of `MagicSidebarComponent` (Organism).
 *
 * Composes `MagicListItemComponent`, `MagicBadgeComponent`, `MagicAccordionComponent`,
 * `MagicButtonComponent`, `MagicToolTipComponent`, and `MagicProgressIndicatorComponent`
 * to deliver persistent, collapsible mini-rail, and modal navigation drawers with nested
 * items, collapsible groups, and active route highlighting.
 *
 * @see https://m3.material.io/components/navigation-drawer/overview
 */
@Component({
  selector: 'magic-sidebar',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    MatIcon,
    MagicBadgeComponent,
    MagicButtonComponent,
    MagicProgressIndicatorComponent,
    MagicToolTipComponent,
    MagicAccordionComponent,
    MagicAccordionPanelDirective,
    MagicListItemComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class MagicSidebarComponent
  implements SignalProps<SidebarSignalInputs>
{
  /** Id applied to the inner sidebar navigation surface (removed from host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the inner sidebar surface. */
  readonly testId = input<string>();
  /** Accessible name applied to the `<nav>` landmark (`aria-label`). */
  readonly ariaLabel = input<string>();
  /** Drawer layout variant (`'persistent' | 'mini' | 'modal'`). */
  readonly variant = input<MagicSidebarVariant>('persistent');
  /** Viewport edge to which the drawer is anchored (`'left' | 'right'`). */
  readonly position = input<MagicSidebarPosition>('left');
  /** Controlled open/drawer visibility state (defaults to `true` for persistent/mini, `false` for modal). */
  readonly open = input<boolean | undefined>(undefined);
  /** Controlled mini-rail collapsed state. */
  readonly collapsed = input<boolean | undefined>(undefined);
  /** Initial mini-rail collapsed state when uncontrolled. */
  readonly defaultCollapsed = input<boolean>(false);
  /** Expanded drawer width in pixels or CSS length. */
  readonly width = input<number | string>(260);
  /** Collapsed mini-rail width in pixels or CSS length. */
  readonly collapsedWidth = input<number | string>(72);
  /** Primary brand or section title rendered in the sidebar header. */
  readonly headerTitle = input<string>();
  /** Optional secondary subtitle rendered in the sidebar header. */
  readonly headerSubtitle = input<string>();
  /** Optional brand logo icon name or asset rendered in the sidebar header. */
  readonly headerLogo = input<unknown>();
  /** Optional custom footer text/node rendered at the bottom of the sidebar. */
  readonly footerContent = input<unknown>();
  /** Flat or nested top-level navigation items. */
  readonly items = input<readonly MagicSidebarItem[]>([]);
  /** Grouped (and optionally collapsible) navigation sections. */
  readonly groups = input<readonly MagicSidebarGroup[]>([]);
  /** Controlled identifier of the currently active navigation item. */
  readonly activeItemId = input<string | undefined>(undefined);
  /** Controlled list of expanded group identifiers. */
  readonly expandedGroupIds = input<readonly string[] | undefined>(undefined);
  /** Renders a built-in collapse/expand toggle button when true. */
  readonly showCollapseToggle = input<boolean>(false);
  /** Renders modal variant inline without a viewport overlay for deterministic visual baselines. */
  readonly disablePortal = input<boolean>(false);
  /** Semantic color intent applied to active highlights and accents. */
  readonly color = input<ColorIntent>('primary');
  /** Standardized component density/size preset (`xs`..`xl`). */
  readonly size = input<AtomicSize>('md');
  /** Disables interactive controls across the sidebar when true. */
  readonly disabled = input<boolean>(false);
  /** Displays a loading indicator inside the sidebar when true. */
  readonly loading = input<boolean>(false);

  /** Emits when the drawer open state changes. */
  readonly openChange = output<boolean>();
  /** Emits when the mini-rail collapsed state changes. */
  readonly collapsedChange = output<boolean>();
  /** Emits when an enabled navigation item is selected. */
  readonly itemSelected = output<MagicSidebarItem>();
  /** Emits when the set of expanded group IDs changes. */
  readonly expandedGroupsChange = output<string[]>();

  private readonly uncontrolledOpen = signal<boolean | undefined>(undefined);
  private readonly uncontrolledCollapsed = signal<boolean | undefined>(
    undefined,
  );
  private readonly uncontrolledExpandedGroups = signal<
    readonly string[] | undefined
  >(undefined);

  /** Effective open visibility state (`open` input overrides internal state). */
  readonly isOpen = computed<boolean>(() => {
    const controlled = this.open();
    if (controlled !== undefined) {
      return controlled;
    }
    const local = this.uncontrolledOpen();
    if (local !== undefined) {
      return local;
    }
    return this.variant() !== 'modal';
  });

  /** Effective collapsed state (`collapsed` input overrides internal state). */
  readonly isCollapsed = computed<boolean>(() => {
    const controlled = this.collapsed();
    if (controlled !== undefined) {
      return controlled;
    }
    const local = this.uncontrolledCollapsed();
    if (local !== undefined) {
      return local;
    }
    return this.defaultCollapsed();
  });

  /** Effective list of expanded collapsible group identifiers. */
  readonly resolvedExpandedGroupIds = computed<readonly string[]>(() => {
    const controlled = this.expandedGroupIds();
    if (controlled !== undefined) {
      return controlled;
    }
    const local = this.uncontrolledExpandedGroups();
    if (local !== undefined) {
      return local;
    }
    return this.groups()
      .filter((group) => group.collapsible && group.defaultExpanded !== false)
      .map((group) => group.id);
  });

  /** Flattened top-level items with cycle & depth protection. */
  protected readonly flattenedItems = computed<readonly FlattenedSidebarEntry[]>(
    () => flattenSidebarItems(this.items()),
  );

  /** Collapsible groups mapped to `AccordionItem` descriptors. */
  protected readonly collapsibleGroups = computed<readonly MagicSidebarGroup[]>(
    () => this.groups().filter((group) => Boolean(group.collapsible)),
  );

  /** Static (non-collapsible) groups. */
  protected readonly staticGroups = computed<readonly MagicSidebarGroup[]>(() =>
    this.groups().filter((group) => !group.collapsible),
  );

  /** Accordion items backing collapsible navigation groups. */
  protected readonly accordionItems = computed<readonly AccordionItem[]>(() =>
    this.collapsibleGroups().map((group) => ({
      id: group.id,
      title: group.title || group.id,
      icon: group.icon,
      disabled: this.disabled(),
      expanded: this.resolvedExpandedGroupIds().includes(group.id),
    })),
  );

  protected readonly headerLogoString = computed(() => {
    const logo = this.headerLogo();
    return typeof logo === 'string' && logo.trim().length > 0
      ? logo.trim()
      : undefined;
  });

  protected readonly footerContentString = computed(() => {
    const footer = this.footerContent();
    return typeof footer === 'string' && footer.trim().length > 0
      ? footer.trim()
      : undefined;
  });

  protected readonly drawerWidthCss = computed(() =>
    toCssLength(this.isCollapsed() ? this.collapsedWidth() : this.width()),
  );

  protected readonly collapseToggleIcon = computed(() => {
    const isRight = this.position() === 'right';
    if (this.isCollapsed()) {
      return isRight ? 'chevron_left' : 'chevron_right';
    }
    return isRight ? 'chevron_right' : 'chevron_left';
  });

  protected readonly collapseToggleAriaLabel = computed(() =>
    this.isCollapsed() ? 'Expand sidebar' : 'Collapse sidebar',
  );

  protected readonly hostClasses = computed(() =>
    [
      'magic-sidebar',
      `magic-sidebar--variant-${this.variant()}`,
      `magic-sidebar--position-${this.position()}`,
      `magic-sidebar--color-${this.color()}`,
      `magic-sidebar--size-${this.size()}`,
      this.isCollapsed() ? 'magic-sidebar--collapsed' : '',
      this.isOpen() ? 'magic-sidebar--open' : 'magic-sidebar--closed',
      this.disablePortal() ? 'magic-sidebar--inline' : '',
      this.disabled() ? 'magic-sidebar--disabled' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Determines whether a given navigation item is active per contract ergonomics. */
  isItemActive(item: MagicSidebarItem): boolean {
    const activeId = this.activeItemId();
    return activeId !== undefined
      ? item.id === activeId
      : Boolean(item.active);
  }

  /** Returns flattened items for a given navigation group with cycle/depth protection. */
  protected getGroupEntries(
    group: MagicSidebarGroup,
  ): readonly FlattenedSidebarEntry[] {
    return flattenSidebarItems(group.items);
  }

  /** Handles navigation item selection, ignoring disabled items or disabled sidebar. */
  protected handleItemSelect(item: MagicSidebarItem): void {
    if (this.disabled() || item.disabled) {
      return;
    }
    this.itemSelected.emit(item);
  }

  /** Toggles the mini-rail collapsed state and emits `collapsedChange`. */
  protected handleCollapseToggle(): void {
    if (this.disabled()) {
      return;
    }
    const next = !this.isCollapsed();
    if (this.collapsed() === undefined) {
      this.uncontrolledCollapsed.set(next);
    }
    this.collapsedChange.emit(next);
  }

  /** Closes the modal drawer and emits `openChange(false)`. */
  protected handleClose(): void {
    if (this.disabled()) {
      return;
    }
    if (this.open() === undefined) {
      this.uncontrolledOpen.set(false);
    }
    this.openChange.emit(false);
  }

  /** Propagates collapsible group expansion changes from `MagicAccordionComponent`. */
  protected handleExpandedGroupsChange(groupIds: readonly string[]): void {
    if (this.disabled()) {
      return;
    }
    const next = [...groupIds];
    if (this.expandedGroupIds() === undefined) {
      this.uncontrolledExpandedGroups.set(next);
    }
    this.expandedGroupsChange.emit(next);
  }
}
