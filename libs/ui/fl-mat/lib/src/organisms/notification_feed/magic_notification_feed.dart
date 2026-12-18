/// Material 3 [MagicNotificationFeed] Atomic Design organism widget.
library;

import 'package:flutter/material.dart';

import '../../atoms/badge/magic_badge.dart';
import '../../atoms/button/magic_button.dart';
import '../../atoms/chip/magic_chip.dart';
import '../../atoms/progress_indicator/magic_progress_indicator.dart';
import '../../core/magic_icon.dart';
import '../../interfaces/atomic_interfaces.dart';
import '../../molecules/avatar/magic_avatar.dart';
import '../../molecules/card/magic_card.dart';
import '../../molecules/list_item/magic_list_item.dart';
import '../../molecules/tabs/magic_tabs.dart';
import '../../theme/magic_theme.dart';

/// Material 3 filterable notification and activity stream organism supporting
/// `all`, `unread`, and `critical` tabs, count badges, category chips, inline
/// item actions, and read/dismiss controls.
///
/// Mirrors `NotificationFeedOrganismProps` from
/// `@mono-magic/atomic-design-interfaces`.
class MagicNotificationFeed extends StatefulWidget {
  /// Creates a [MagicNotificationFeed].
  const MagicNotificationFeed({
    super.key,
    this.id,
    this.testId,
    this.ariaLabel = 'Notification feed',
    this.title = 'Notifications',
    required this.items,
    this.activeFilter,
    this.defaultFilter = MagicNotificationFilter.all,
    this.showFilters = true,
    this.showMarkAllRead = true,
    this.showClearAll = false,
    this.showCategoryChips = true,
    this.maxHeight,
    this.emptyMessage = 'No notifications yet.',
    this.emptyFilterMessage = 'No notifications match this filter.',
    this.elevated = true,
    this.dense = false,
    this.color = ColorIntent.primary,
    this.size = AtomicSize.md,
    this.disabled = false,
    this.loading = false,
    this.onFilterChange,
    this.onItemClick,
    this.onActionClick,
    this.onMarkRead,
    this.onMarkAllRead,
    this.onDismiss,
    this.onClearAll,
    this.headerActionsSlot,
    this.emptySlot,
  });

  /// Optional logical identifier.
  final String? id;

  /// Optional test key mapped to `ValueKey<String>`.
  final String? testId;

  /// Accessible screen-reader label for the feed.
  final String ariaLabel;

  /// Feed heading title.
  final String title;

  /// Notification items rendered in the stream.
  final List<MagicNotificationItem> items;

  /// Controlled active filter tab.
  final MagicNotificationFilter? activeFilter;

  /// Initial active filter tab when uncontrolled.
  final MagicNotificationFilter defaultFilter;

  /// Renders `All`, `Unread`, and `Critical` filter tabs when true.
  final bool showFilters;

  /// Renders a "Mark all read" header action when true.
  final bool showMarkAllRead;

  /// Renders a "Clear all" header action when true.
  final bool showClearAll;

  /// Renders item category chips when true.
  final bool showCategoryChips;

  /// Optional maximum height for the scrollable feed list.
  final double? maxHeight;

  /// Message displayed when [items] is empty.
  final String emptyMessage;

  /// Message displayed when no items match the active filter.
  final String emptyFilterMessage;

  /// Applies raised card elevation when true.
  final bool elevated;

  /// Reduces vertical padding for compact density when true.
  final bool dense;

  /// Semantic color intent for active tabs and unread indicators.
  final ColorIntent color;

  /// Standardized component density/size preset.
  final AtomicSize size;

  /// Disables interactive controls across the feed when true.
  final bool disabled;

  /// Displays a loading indicator when true.
  final bool loading;

  /// Callback fired when the active filter tab changes.
  final ValueChanged<MagicNotificationFilter>? onFilterChange;

  /// Callback fired when an enabled notification item is tapped.
  final ValueChanged<MagicNotificationItem>? onItemClick;

  /// Callback fired when an inline item action button is pressed.
  final void Function(
    MagicNotificationItem item,
    MagicNotificationAction action,
  )?
  onActionClick;

  /// Callback fired when a notification's read state is toggled.
  final void Function(String itemId, bool read)? onMarkRead;

  /// Callback fired when "Mark all read" is pressed.
  final VoidCallback? onMarkAllRead;

  /// Callback fired when a notification item is dismissed.
  final ValueChanged<String>? onDismiss;

  /// Callback fired when "Clear all" is pressed.
  final VoidCallback? onClearAll;

  /// Optional custom header action widget.
  final Widget? headerActionsSlot;

  /// Optional custom empty state widget.
  final Widget? emptySlot;

  @override
  State<MagicNotificationFeed> createState() => _MagicNotificationFeedState();
}

class _MagicNotificationFeedState extends State<MagicNotificationFeed> {
  late MagicNotificationFilter _internalFilter;

  @override
  void initState() {
    super.initState();
    _internalFilter = widget.activeFilter ?? widget.defaultFilter;
  }

  MagicNotificationFilter get _currentFilter =>
      widget.activeFilter ?? _internalFilter;

  String _filterId(MagicNotificationFilter filter) => switch (filter) {
    MagicNotificationFilter.all => 'all',
    MagicNotificationFilter.unread => 'unread',
    MagicNotificationFilter.critical => 'critical',
  };

  MagicNotificationFilter _filterFromId(String id) => switch (id) {
    'unread' => MagicNotificationFilter.unread,
    'critical' => MagicNotificationFilter.critical,
    _ => MagicNotificationFilter.all,
  };

  ColorIntent _severityColor(AlertSeverity severity) => switch (severity) {
    AlertSeverity.info => ColorIntent.primary,
    AlertSeverity.success => ColorIntent.success,
    AlertSeverity.warning => ColorIntent.warning,
    AlertSeverity.error => ColorIntent.error,
  };

  String _severityIcon(AlertSeverity severity) => switch (severity) {
    AlertSeverity.info => 'info',
    AlertSeverity.success => 'check_circle',
    AlertSeverity.warning => 'warning',
    AlertSeverity.error => 'error',
  };

  ButtonVariant _actionVariant(MagicNotificationActionVariant variant) =>
      switch (variant) {
        MagicNotificationActionVariant.filled => ButtonVariant.filled,
        MagicNotificationActionVariant.outlined => ButtonVariant.outlined,
        MagicNotificationActionVariant.text => ButtonVariant.text,
      };

  void _setFilter(MagicNotificationFilter next) {
    if (widget.disabled) return;
    if (widget.activeFilter == null) {
      setState(() => _internalFilter = next);
    }
    widget.onFilterChange?.call(next);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final intent = MagicTheme.resolveIntent(context, widget.color);
    final unreadCount = widget.items.where((i) => !i.read).length;
    final criticalCount = widget.items.where((i) => i.critical).length;

    final filteredItems = switch (_currentFilter) {
      MagicNotificationFilter.unread =>
        widget.items.where((i) => !i.read).toList(),
      MagicNotificationFilter.critical =>
        widget.items.where((i) => i.critical).toList(),
      MagicNotificationFilter.all => widget.items,
    };

    final listContent = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: filteredItems.map((item) {
        final itemDisabled = widget.disabled || item.disabled;
        final sevColor = _severityColor(item.severity);
        final isUnread = !item.read;

        final leading = MagicBadge(
          content: '',
          hidden: !isUnread,
          color: item.critical ? ColorIntent.error : sevColor,
          size: AtomicSize.xs,
          child: MagicAvatar(
            src: item.avatarSrc,
            initials: item.avatarText,
            iconName: item.avatarSrc == null && item.avatarText == null
                ? (item.icon ?? _severityIcon(item.severity))
                : null,
            alt: item.title,
            size: widget.dense ? AtomicSize.sm : AtomicSize.md,
            color: sevColor,
          ),
        );

        final trailing = Row(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Text(
              item.timestamp,
              style: theme.textTheme.bodySmall?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
            if (widget.onMarkRead != null)
              MagicButton(
                kind: ButtonKind.icon,
                variant: ButtonVariant.text,
                color: ColorIntent.neutral,
                size: AtomicSize.xs,
                label: isUnread ? 'Mark as read' : 'Mark as unread',
                leadingIconName:
                    isUnread ? 'mark_email_read' : 'mark_email_unread',
                ariaLabel: isUnread ? 'Mark as read' : 'Mark as unread',
                disabled: itemDisabled,
                testId: widget.testId != null
                    ? '${widget.testId}-toggle-read-${item.id}'
                    : null,
                onPressed: () {
                  if (!itemDisabled) {
                    widget.onMarkRead!(item.id, isUnread);
                  }
                },
              ),
            if (widget.onDismiss != null)
              MagicButton(
                kind: ButtonKind.icon,
                variant: ButtonVariant.text,
                color: ColorIntent.neutral,
                size: AtomicSize.xs,
                label: 'Dismiss notification',
                leadingIconName: 'close',
                ariaLabel: 'Dismiss notification',
                disabled: itemDisabled,
                testId: widget.testId != null
                    ? '${widget.testId}-dismiss-${item.id}'
                    : null,
                onPressed: () {
                  if (!itemDisabled) {
                    widget.onDismiss!(item.id);
                  }
                },
              ),
          ],
        );

        return Container(
          key: ValueKey<String>(item.id),
          margin: EdgeInsets.only(bottom: widget.dense ? 4 : 8),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(10),
            color: isUnread
                ? intent.container.withValues(alpha: 0.35)
                : Colors.transparent,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              MagicListItem(
                primaryText: item.title,
                secondaryText: item.message,
                leadingSlot: leading,
                trailingSlot: trailing,
                interactive: !itemDisabled && widget.onItemClick != null,
                disabled: itemDisabled,
                dense: widget.dense,
                size: widget.dense ? AtomicSize.sm : widget.size,
                color: sevColor,
                testId: widget.testId != null
                    ? '${widget.testId}-item-${item.id}'
                    : null,
                onTap: () {
                  if (!itemDisabled) {
                    widget.onItemClick?.call(item);
                  }
                },
              ),
              if ((widget.showCategoryChips && item.category != null) ||
                  item.critical ||
                  item.actions.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 12, 8),
                  child: Wrap(
                    alignment: WrapAlignment.spaceBetween,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    spacing: 8,
                    runSpacing: 6,
                    children: <Widget>[
                      Wrap(
                        spacing: 6,
                        children: <Widget>[
                          if (widget.showCategoryChips && item.category != null)
                            MagicChip(
                              chips: <ChipItem>[
                                ChipItem(
                                  id: '${item.id}-cat',
                                  label: item.category!,
                                ),
                              ],
                              color: sevColor,
                              size: AtomicSize.xs,
                            ),
                          if (item.critical)
                            MagicChip(
                              chips: <ChipItem>[
                                ChipItem(
                                  id: '${item.id}-crit',
                                  label: 'Critical',
                                ),
                              ],
                              color: ColorIntent.error,
                              size: AtomicSize.xs,
                            ),
                        ],
                      ),
                      if (item.actions.isNotEmpty)
                        Wrap(
                          spacing: 6,
                          children: item.actions
                              .map(
                                (action) => MagicButton(
                                  label: action.label,
                                  variant: _actionVariant(action.variant),
                                  color: action.color ?? widget.color,
                                  size: AtomicSize.xs,
                                  disabled: itemDisabled,
                                  testId: widget.testId != null
                                      ? '${widget.testId}-action-${item.id}-${action.id}'
                                      : null,
                                  onPressed: () {
                                    if (!itemDisabled) {
                                      widget.onActionClick?.call(item, action);
                                    }
                                  },
                                ),
                              )
                              .toList(),
                        ),
                    ],
                  ),
                ),
            ],
          ),
        );
      }).toList(),
    );

    return Semantics(
      label: widget.ariaLabel,
      enabled: !widget.disabled,
      container: true,
      child: Opacity(
        opacity: widget.disabled ? 0.65 : 1.0,
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 540),
          child: MagicCard(
            id: widget.id,
            testId: widget.testId,
            ariaLabel: widget.ariaLabel,
            appearance: widget.elevated
                ? CardAppearance.raised
                : CardAppearance.outlined,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                if (widget.loading) ...<Widget>[
                  MagicProgressIndicator(
                    type: ProgressIndicatorType.bar,
                    mode: ProgressIndicatorMode.indeterminate,
                    color: widget.color,
                    size: AtomicSize.xs,
                  ),
                  const SizedBox(height: 10),
                ],
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  runSpacing: 6,
                  children: <Widget>[
                    MagicBadge(
                      content: unreadCount,
                      hidden: unreadCount == 0,
                      color: widget.color,
                      size: AtomicSize.sm,
                      overlap: false,
                      child: Padding(
                        padding: EdgeInsets.only(
                          right: unreadCount > 0 ? 14 : 0,
                        ),
                        child: Text(
                          widget.title,
                          style: theme.textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    ),
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        if (widget.showMarkAllRead && unreadCount > 0)
                          MagicButton(
                            variant: ButtonVariant.text,
                            color: widget.color,
                            size: AtomicSize.xs,
                            label: 'Mark all read',
                            disabled: widget.disabled,
                            testId: widget.testId != null
                                ? '${widget.testId}-mark-all-read'
                                : null,
                            onPressed: () {
                              if (!widget.disabled) {
                                widget.onMarkAllRead?.call();
                              }
                            },
                          ),
                        if (widget.showClearAll && widget.items.isNotEmpty)
                          MagicButton(
                            variant: ButtonVariant.text,
                            color: ColorIntent.neutral,
                            size: AtomicSize.xs,
                            label: 'Clear all',
                            disabled: widget.disabled,
                            testId: widget.testId != null
                                ? '${widget.testId}-clear-all'
                                : null,
                            onPressed: () {
                              if (!widget.disabled) {
                                widget.onClearAll?.call();
                              }
                            },
                          ),
                        if (widget.headerActionsSlot != null)
                          widget.headerActionsSlot!,
                      ],
                    ),
                  ],
                ),
                if (widget.showFilters) ...<Widget>[
                  const SizedBox(height: 10),
                  MagicTabs(
                    items: <TabItem>[
                      TabItem(
                        id: 'all',
                        label: 'All',
                        badgeContent: widget.items.length,
                        disabled: widget.disabled,
                      ),
                      TabItem(
                        id: 'unread',
                        label: 'Unread',
                        badgeContent: unreadCount,
                        disabled: widget.disabled,
                      ),
                      TabItem(
                        id: 'critical',
                        label: 'Critical',
                        badgeContent: criticalCount,
                        disabled: widget.disabled,
                      ),
                    ],
                    activeTabId: _filterId(_currentFilter),
                    color: widget.color,
                    size: widget.dense ? AtomicSize.sm : widget.size,
                    variant: TabsVariant.secondary,
                    onTabChange: (tab) => _setFilter(_filterFromId(tab.id)),
                  ),
                ],
                const Divider(height: 16),
                if (filteredItems.isEmpty)
                  widget.emptySlot ??
                      Padding(
                        key: widget.testId != null
                            ? ValueKey<String>('${widget.testId}-empty')
                            : null,
                        padding: const EdgeInsets.symmetric(vertical: 24),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: <Widget>[
                            MagicIcon(
                              iconName: 'notifications_none',
                              size: 28,
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                            const SizedBox(height: 8),
                            Text(
                              widget.items.isEmpty
                                  ? widget.emptyMessage
                                  : widget.emptyFilterMessage,
                              textAlign: TextAlign.center,
                              style: theme.textTheme.bodyMedium?.copyWith(
                                color: theme.colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ],
                        ),
                      )
                else if (widget.maxHeight != null)
                  ConstrainedBox(
                    constraints: BoxConstraints(maxHeight: widget.maxHeight!),
                    child: SingleChildScrollView(child: listContent),
                  )
                else
                  listContent,
              ],
            ),
          ),
        ),
      ),
    );
  }
}
