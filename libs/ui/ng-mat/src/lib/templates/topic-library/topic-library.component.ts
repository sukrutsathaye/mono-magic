import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type {
  MagicNavItem,
  MagicTopicCardAction,
  MagicTopicCardItem,
  MagicTopicCatalogFilter,
  MagicTopicCatalogRole,
  MagicTopicLibraryCatalogProps,
  MagicTopicLibraryStat,
  MenuItem,
  TopicLibraryTemplateProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicNavbarComponent } from '../../organisms/navbar/navbar.component';
import {
  DEFAULT_TOPIC_CARD_ACTIONS,
  MagicTopicCatalogGridComponent,
} from '../../organisms/topic-catalog-grid/topic-catalog-grid.component';

export type { MagicTopicLibraryCatalogProps, MagicTopicLibraryStat };

type TopicLibraryTemplateSignalInputs = Omit<
  TopicLibraryTemplateProps,
  | 'onNavigate'
  | 'onUserMenuSelect'
  | 'onPrimaryAction'
  | 'onSearchChange'
  | 'onStatusFilterChange'
  | 'onActionClick'
>;

/** Default navbar user menu. */
export const DEFAULT_LIBRARY_USER_MENU: readonly MenuItem[] = [
  { id: 'sign-out', label: 'Sign out', icon: 'logout' },
];

/**
 * Angular 22 Material 3 standalone implementation of `MagicTopicLibraryTemplate` (Template).
 *
 * The home page after sign-in: `MagicNavbarComponent`, a page heading with
 * optional headline stats and a primary action (shown to teachers and
 * admins), then `MagicTopicCatalogGridComponent` with the viewer's role.
 *
 * @example
 * ```html
 * <magic-topic-library-template
 *   brandTitle="Reflective Learning"
 *   role="teacher"
 *   primaryActionLabel="Add topic"
 *   [catalog]="{ topics: topics() }"
 *   (actionClicked)="open($event.topic, $event.action)"
 * />
 * ```
 */
@Component({
  selector: 'magic-topic-library-template',
  standalone: true,
  imports: [MagicButtonComponent, MagicNavbarComponent, MagicTopicCatalogGridComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './topic-library.component.html',
  styleUrl: './topic-library.component.scss',
})
export class MagicTopicLibraryTemplateComponent
  implements SignalProps<TopicLibraryTemplateSignalInputs>
{
  /** Id applied to the page (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the page. */
  readonly testId = input<string>();
  /** Accessible name of the main region. */
  readonly ariaLabel = input<string>();
  /** Product name in the navbar. */
  readonly brandTitle = input.required<string>();
  /** Navbar items. */
  readonly navItems = input<readonly MagicNavItem[]>([]);
  /** Signed-in user's display name. */
  readonly userName = input<string>();
  /** Navbar user menu items. */
  readonly userMenuItems = input<readonly MenuItem[]>(DEFAULT_LIBRARY_USER_MENU);
  /** Viewer role. */
  readonly role = input<MagicTopicCatalogRole>('student');
  /** Page heading. */
  readonly heading = input<string>('Topics');
  /** Text under the heading. */
  readonly subheading = input<string>();
  /** Headline figures. */
  readonly stats = input<readonly MagicTopicLibraryStat[]>([]);
  /** Primary action label; hidden for students and when unset. */
  readonly primaryActionLabel = input<string>();
  /** Props forwarded to the topic catalog. */
  readonly catalog = input.required<MagicTopicLibraryCatalogProps>();

  /** Emits the activated navbar item. */
  readonly navigated = output<MagicNavItem>();
  /** Emits the chosen user menu item. */
  readonly userMenuSelect = output<MenuItem>();
  /** Emits when the primary action is activated. */
  readonly primaryAction = output<void>();
  /** Emits the catalog search query. */
  readonly searchChange = output<string>();
  /** Emits the catalog status filter. */
  readonly statusFilterChange = output<MagicTopicCatalogFilter>();
  /** Emits `{ topic, action }` when a topic card action is activated. */
  readonly actionClicked = output<{ topic: MagicTopicCardItem; action: MagicTopicCardAction }>();

  /** True when the primary action is visible. */
  readonly primaryActionVisible = computed(
    () => Boolean(this.primaryActionLabel()) && this.role() !== 'student',
  );

  protected readonly defaultActions = DEFAULT_TOPIC_CARD_ACTIONS;

  protected readonly hostClasses = computed(() =>
    ['magic-topic-library-template', `magic-topic-library-template--role-${this.role()}`].join(' '),
  );

  protected handlePrimaryAction(): void {
    if (this.primaryActionVisible() && !this.catalog().disabled) {
      this.primaryAction.emit();
    }
  }
}
