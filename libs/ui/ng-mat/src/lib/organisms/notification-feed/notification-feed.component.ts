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
  AlertSeverity,
  AtomicSize,
  ColorIntent,
  MagicNotificationAction,
  MagicNotificationFilter,
  MagicNotificationItem,
  NotificationFeedOrganismProps,
  TabItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadgeComponent } from '../../atoms/badge/badge.component';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicAvatarComponent } from '../../molecules/avatar/avatar.component';
import { MagicCardComponent } from '../../molecules/card/card.component';
import { MagicListItemComponent } from '../../molecules/list-item/list-item.component';
import { MagicTabsComponent } from '../../molecules/tabs/tabs.component';

export type {
  MagicNotificationAction,
  MagicNotificationFilter,
  MagicNotificationItem,
};

type NotificationFeedSignalInputs = Omit<
  NotificationFeedOrganismProps,
  | 'onFilterChange'
  | 'onItemClick'
  | 'onActionClick'
  | 'onMarkRead'
  | 'onMarkAllRead'
  | 'onDismiss'
  | 'onClearAll'
>;

const SEVERITY_ICON: Record<AlertSeverity, string> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
};

const SEVERITY_COLOR: Record<AlertSeverity, ColorIntent> = {
  info: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

/**
 * Angular 22 Material 3 standalone implementation of `MagicNotificationFeedComponent` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicTabsComponent`, `MagicListItemComponent`,
 * `MagicAvatarComponent`, `MagicBadgeComponent`, `MagicChipComponent`,
 * `MagicButtonComponent`, and `MagicProgressIndicatorComponent` to render a
 * filterable activity/alert stream (`all` / `unread` / `critical`).
 */
@Component({
  selector: 'magic-notification-feed',
  standalone: true,
  imports: [
    MatIcon,
    MagicBadgeComponent,
    MagicButtonComponent,
    MagicChipComponent,
    MagicProgressIndicatorComponent,
    MagicAvatarComponent,
    MagicCardComponent,
    MagicListItemComponent,
    MagicTabsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './notification-feed.component.html',
  styleUrl: './notification-feed.component.scss',
})
export class MagicNotificationFeedComponent
  implements SignalProps<NotificationFeedSignalInputs>
{
  /** Id applied to the inner feed container (removed from host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the inner feed container. */
  readonly testId = input<string>();
  /** Accessible name applied to the feed region (`aria-label`). */
  readonly ariaLabel = input<string>();
  /** Feed panel heading title. */
  readonly title = input<string>('Notifications');
  /** Notification items rendered in the feed stream. */
  readonly items = input<readonly MagicNotificationItem[]>([]);
  /** Controlled active filter tab (`'all' | 'unread' | 'critical'`). */
  readonly activeFilter = input<MagicNotificationFilter | undefined>(undefined);
  /** Initial active filter tab when uncontrolled. */
  readonly defaultFilter = input<MagicNotificationFilter>('all');
  /** Renders filter tabs (`All`, `Unread`, `Critical`) with count badges when true. */
  readonly showFilters = input<boolean>(true);
  /** Renders a "Mark all read" header action button when true. */
  readonly showMarkAllRead = input<boolean>(true);
  /** Renders a "Clear all" header action button when true. */
  readonly showClearAll = input<boolean>(true);
  /** Renders item `category` tags as `MagicChipComponent` elements when true. */
  readonly showCategoryChips = input<boolean>(true);
  /** Optional maximum height for the scrollable feed container. */
  readonly maxHeight = input<number | string | undefined>(undefined);
  /** Message displayed when `items` is empty. */
  readonly emptyMessage = input<string>('No notifications yet.');
  /** Message displayed when items exist but none match the active filter. */
  readonly emptyFilterMessage = input<string>(
    'No notifications match this filter.',
  );
  /** Applies elevated card shadow styling when true. */
  readonly elevated = input<boolean>(true);
  /** Reduces vertical padding for compact feed density when true. */
  readonly dense = input<boolean>(false);
  /** Semantic color intent applied to active tabs, unread indicators, and accents. */
  readonly color = input<ColorIntent>('primary');
  /** Standardized component density/size preset (`xs`..`xl`). */
  readonly size = input<AtomicSize>('md');
  /** Disables interactive controls across the notification feed when true. */
  readonly disabled = input<boolean>(false);
  /** Displays a loading indicator inside the feed when true. */
  readonly loading = input<boolean>(false);

  /** Emits when the active filter tab changes. */
  readonly filterChange = output<MagicNotificationFilter>();
  /** Emits when an enabled notification item is clicked/activated. */
  readonly itemClick = output<MagicNotificationItem>();
  /** Emits `{ item, action }` when an inline notification action button is activated. */
  readonly actionClick = output<{
    item: MagicNotificationItem;
    action: MagicNotificationAction;
  }>();
  /** Emits `{ itemId, read }` when a notification's read state is toggled. */
  readonly markRead = output<{ itemId: string; read: boolean }>();
  /** Emits when the "Mark all read" action is activated. */
  readonly markAllRead = output<void>();
  /** Emits the notification ID when a single notification item is dismissed. */
  readonly dismissed = output<string>();
  /** Emits when the "Clear all" action is activated. */
  readonly clearAll = output<void>();

  private readonly uncontrolledFilter = signal<
    MagicNotificationFilter | undefined
  >(undefined);

  /** Effective active filter tab (`activeFilter` overrides internal state). */
  readonly currentFilter = computed<MagicNotificationFilter>(
    () => this.activeFilter() ?? this.uncontrolledFilter() ?? this.defaultFilter(),
  );

  /** Total count of unread items. */
  readonly unreadCount = computed(
    () => this.items().filter((item) => !item.read).length,
  );

  /** Total count of critical items (strictly tied to `Boolean(item.critical)`). */
  readonly criticalCount = computed(
    () => this.items().filter((item) => Boolean(item.critical)).length,
  );

  /** Filtered notification items according to `currentFilter()`. */
  readonly filteredItems = computed<readonly MagicNotificationItem[]>(() => {
    const all = this.items();
    const filter = this.currentFilter();
    if (filter === 'unread') {
      return all.filter((item) => !item.read);
    }
    if (filter === 'critical') {
      return all.filter((item) => Boolean(item.critical));
    }
    return all;
  });

  protected readonly filterTabs = computed<readonly TabItem[]>(() => [
    {
      id: 'all',
      label: 'All',
      badgeContent: this.items().length > 0 ? this.items().length : undefined,
      disabled: this.disabled(),
    },
    {
      id: 'unread',
      label: 'Unread',
      badgeContent: this.unreadCount() > 0 ? this.unreadCount() : undefined,
      disabled: this.disabled(),
    },
    {
      id: 'critical',
      label: 'Critical',
      badgeContent: this.criticalCount() > 0 ? this.criticalCount() : undefined,
      disabled: this.disabled(),
    },
  ]);

  protected readonly maxHeightCss = computed(() => {
    const val = this.maxHeight();
    if (val === undefined) {
      return null;
    }
    return typeof val === 'number' ? `${val}px` : val;
  });

  protected readonly hostClasses = computed(() =>
    [
      'magic-notification-feed',
      `magic-notification-feed--color-${this.color()}`,
      `magic-notification-feed--size-${this.size()}`,
      this.dense() ? 'magic-notification-feed--dense' : '',
      this.disabled() ? 'magic-notification-feed--disabled' : '',
      this.loading() ? 'magic-notification-feed--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected getItemIcon(item: MagicNotificationItem): string | undefined {
    if (item.avatarSrc || item.avatarText) {
      return undefined;
    }
    return item.icon || SEVERITY_ICON[item.severity ?? 'info'];
  }

  protected getSeverityColor(severity?: AlertSeverity): ColorIntent {
    return SEVERITY_COLOR[severity ?? 'info'];
  }

  protected handleFilterChange(tabId: string): void {
    if (this.disabled()) {
      return;
    }
    const next = tabId as MagicNotificationFilter;
    if (this.activeFilter() === undefined) {
      this.uncontrolledFilter.set(next);
    }
    this.filterChange.emit(next);
  }

  protected handleItemClick(item: MagicNotificationItem): void {
    if (this.disabled() || item.disabled) {
      return;
    }
    this.itemClick.emit(item);
  }

  protected handleActionClick(
    event: Event,
    item: MagicNotificationItem,
    action: MagicNotificationAction,
  ): void {
    event.stopPropagation();
    if (this.disabled() || item.disabled) {
      return;
    }
    this.actionClick.emit({ item, action });
  }

  protected handleToggleRead(event: Event, item: MagicNotificationItem): void {
    event.stopPropagation();
    if (this.disabled() || item.disabled) {
      return;
    }
    this.markRead.emit({ itemId: item.id, read: !item.read });
  }

  protected handleDismiss(event: Event, item: MagicNotificationItem): void {
    event.stopPropagation();
    if (this.disabled() || item.disabled) {
      return;
    }
    this.dismissed.emit(item.id);
  }

  protected handleMarkAllRead(): void {
    if (this.disabled() || this.unreadCount() === 0) {
      return;
    }
    this.markAllRead.emit();
  }

  protected handleClearAll(): void {
    if (this.disabled() || this.items().length === 0) {
      return;
    }
    this.clearAll.emit();
  }
}
