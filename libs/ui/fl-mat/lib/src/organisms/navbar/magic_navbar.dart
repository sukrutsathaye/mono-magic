/// Material 3 [MagicNavbar] Atomic Design organism widget.
library;

import 'package:flutter/material.dart';

import '../../atoms/badge/magic_badge.dart';
import '../../atoms/button/magic_button.dart';
import '../../atoms/progress_indicator/magic_progress_indicator.dart';
import '../../core/magic_icon.dart';
import '../../interfaces/atomic_interfaces.dart';
import '../../molecules/avatar/magic_avatar.dart';
import '../../molecules/menu/magic_menu.dart';
import '../../molecules/search_bar/magic_search_bar.dart';
import '../../theme/magic_theme.dart';

/// Material 3 top application bar organism composing brand identity, primary
/// navigation items, optional [MagicSearchBar], theme mode switcher,
/// notification trigger with [MagicBadge], and user [MagicAvatar]/[MagicMenu].
///
/// Implements [PreferredSizeWidget] so it can be placed directly in
/// `Scaffold.appBar` or rendered standalone inside any layout.
class MagicNavbar extends StatefulWidget implements PreferredSizeWidget {
  /// Creates a [MagicNavbar].
  const MagicNavbar({
    super.key,
    this.id,
    this.testId,
    this.ariaLabel,
    this.brandTitle,
    this.brandLogo,
    this.brandLogoName,
    this.items = const <MagicNavItem>[],
    this.searchable = false,
    this.searchQuery,
    this.searchPlaceholder = 'Search...',
    this.onSearchChanged,
    this.themeMode,
    this.onThemeModeChanged,
    this.sticky = false,
    this.elevated = true,
    this.onNavigate,
    this.notificationCount,
    this.onNotificationClick,
    this.userName,
    this.userAvatarSrc,
    this.userMenuItems = const <MenuItemData>[],
    this.onUserMenuSelect,
    this.color = ColorIntent.primary,
    this.size = AtomicSize.md,
    this.disabled = false,
    this.loading = false,
    this.actionsSlot,
  });

  /// Optional logical identifier.
  final String? id;

  /// Optional test key mapped to `ValueKey<String>`.
  final String? testId;

  /// Explicit screen-reader label override.
  final String? ariaLabel;

  /// Brand or application title displayed in the leading slot.
  final String? brandTitle;

  /// Optional custom brand logo widget.
  final Widget? brandLogo;

  /// Optional Material icon string name for the brand logo.
  final String? brandLogoName;

  /// Primary navigation items displayed in the bar.
  final List<MagicNavItem> items;

  /// Renders an integrated [MagicSearchBar] when true.
  final bool searchable;

  /// Controlled search query string.
  final String? searchQuery;

  /// Placeholder text for the integrated search bar.
  final String searchPlaceholder;

  /// Callback fired when the search query changes.
  final ValueChanged<String>? onSearchChanged;

  /// Current theme mode (`light`, `dark`, or `system`).
  final MagicThemeMode? themeMode;

  /// Callback fired when the user cycles the theme mode.
  final ValueChanged<MagicThemeMode>? onThemeModeChanged;

  /// Cross-platform contract flag for sticky positioning.
  ///
  /// In Flutter, pinning the navbar to the top of a viewport is controlled by
  /// placing [MagicNavbar] in `Scaffold.appBar` (via [PreferredSizeWidget]) or
  /// inside a pinned `SliverAppBar`.
  final bool sticky;

  /// Applies elevation shadow styling when true.
  final bool elevated;

  /// Callback fired when an enabled navigation item is tapped.
  ///
  /// Delivers the full [MagicNavItem] (including optional `href`) so apps can
  /// dispatch to `Navigator`, `GoRouter`, or deep-link handlers.
  final ValueChanged<MagicNavItem>? onNavigate;

  /// Optional unread notification badge count.
  final int? notificationCount;

  /// Callback fired when the notification trigger is tapped.
  final VoidCallback? onNotificationClick;

  /// Optional signed-in user display name.
  final String? userName;

  /// Optional signed-in user avatar image URL.
  final String? userAvatarSrc;

  /// Optional menu items for the user profile [MagicMenu].
  final List<MenuItemData> userMenuItems;

  /// Callback fired when a user profile menu item is selected.
  final ValueChanged<MenuItemData>? onUserMenuSelect;

  /// Semantic color intent applied to the navbar surface/accents.
  final ColorIntent color;

  /// Standardized component density/size preset.
  final AtomicSize size;

  /// Disables interactive controls across the navbar when true.
  final bool disabled;

  /// Displays an inline loading indicator when true.
  final bool loading;

  /// Optional custom trailing widget slot.
  final Widget? actionsSlot;

  static double _heightForSize(AtomicSize size) {
    switch (size) {
      case AtomicSize.xs:
        return 44;
      case AtomicSize.sm:
        return 52;
      case AtomicSize.md:
        return 64;
      case AtomicSize.lg:
        return 72;
      case AtomicSize.xl:
        return 80;
    }
  }

  @override
  Size get preferredSize => Size.fromHeight(_heightForSize(size));

  @override
  State<MagicNavbar> createState() => _MagicNavbarState();
}

class _MagicNavbarState extends State<MagicNavbar> {
  late MagicThemeMode _internalThemeMode;

  @override
  void initState() {
    super.initState();
    _internalThemeMode = widget.themeMode ?? MagicThemeMode.system;
  }

  @override
  void didUpdateWidget(covariant MagicNavbar oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.themeMode != null && widget.themeMode != oldWidget.themeMode) {
      _internalThemeMode = widget.themeMode!;
    }
  }

  MagicThemeMode get _effectiveThemeMode =>
      widget.themeMode ?? _internalThemeMode;

  IconData _iconForThemeMode(MagicThemeMode mode) {
    switch (mode) {
      case MagicThemeMode.light:
        return Icons.light_mode;
      case MagicThemeMode.dark:
        return Icons.dark_mode;
      case MagicThemeMode.system:
        return Icons.brightness_auto;
    }
  }

  void _cycleThemeMode() {
    if (widget.disabled) {
      return;
    }
    const modes = MagicThemeMode.values;
    final next = modes[(modes.indexOf(_effectiveThemeMode) + 1) % modes.length];
    setState(() {
      _internalThemeMode = next;
    });
    widget.onThemeModeChanged?.call(next);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    final isNeutral = widget.color == ColorIntent.neutral;
    final intent = MagicTheme.resolveIntent(context, widget.color);
    final bgColor = isNeutral ? colors.surface : intent.main;
    final fgColor = isNeutral ? colors.onSurface : intent.onMain;
    final height = MagicNavbar._heightForSize(widget.size);

    final showThemeSwitcher =
        widget.themeMode != null || widget.onThemeModeChanged != null;
    final showNotifications =
        widget.notificationCount != null || widget.onNotificationClick != null;
    final showUserSection =
        (widget.userName?.isNotEmpty ?? false) ||
        (widget.userAvatarSrc?.isNotEmpty ?? false) ||
        widget.userMenuItems.isNotEmpty;

    return Semantics(
      header: true,
      identifier: widget.testId,
      label: widget.ariaLabel ?? widget.brandTitle ?? 'Navigation bar',
      enabled: !widget.disabled,
      child: Material(
        key: widget.testId != null ? ValueKey<String>(widget.testId!) : null,
        color: bgColor,
        elevation: widget.elevated ? 2 : 0,
        child: Container(
          constraints: BoxConstraints(minHeight: height),
          decoration: widget.elevated
              ? null
              : BoxDecoration(
                  border: Border(
                    bottom: BorderSide(color: colors.outlineVariant),
                  ),
                ),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
          child: LayoutBuilder(
            builder: (context, constraints) {
              final isCompact =
                  constraints.hasBoundedWidth && constraints.maxWidth < 600;
              final brandWidget = Row(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  if (widget.brandLogo != null) ...<Widget>[
                    widget.brandLogo!,
                    const SizedBox(width: 8),
                  ] else if (widget.brandLogoName != null) ...<Widget>[
                    MagicIcon(
                      iconName: widget.brandLogoName,
                      color: fgColor,
                      size: 22,
                    ),
                    const SizedBox(width: 8),
                  ],
                  if (widget.brandTitle != null)
                    Text(
                      widget.brandTitle!,
                      style: theme.textTheme.titleMedium?.copyWith(
                        color: fgColor,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                ],
              );

              final navItemsRow = Row(
                mainAxisSize: MainAxisSize.min,
                children: widget.items.map((item) {
                  final isDisabled = widget.disabled || item.disabled;
                  final button = MagicButton(
                    label: item.label,
                    leadingIcon: item.icon != null
                        ? resolveMagicIconData(iconName: item.icon)
                        : null,
                    variant: item.active
                        ? ButtonVariant.tonal
                        : ButtonVariant.text,
                    color: isNeutral ? ColorIntent.primary : widget.color,
                    foregroundColor:
                        (!isNeutral && !item.active) ? fgColor : null,
                    size: AtomicSize.sm,
                    disabled: isDisabled,
                    ariaLabel: item.label,
                    onPressed: isDisabled
                        ? null
                        : () => widget.onNavigate?.call(item),
                  );

                  final wrapped =
                      (item.badgeCount != null && item.badgeCount! > 0)
                      ? MagicBadge(
                          content: item.badgeCount.toString(),
                          color: ColorIntent.error,
                          size: AtomicSize.sm,
                          child: button,
                        )
                      : button;

                  return Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 2),
                    child: wrapped,
                  );
                }).toList(),
              );

              final utilityWidgets = <Widget>[
                if (widget.searchable) ...<Widget>[
                  SizedBox(
                    width: isCompact ? 160 : 220,
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        color: colors.surface,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 4),
                        child: MagicSearchBar(
                          query: widget.searchQuery,
                          placeholder: widget.searchPlaceholder,
                          label: 'Search',
                          submitLabel: 'Go',
                          size: AtomicSize.sm,
                          disabled: widget.disabled,
                          onQueryChanged: widget.onSearchChanged,
                          onSubmitted: widget.onSearchChanged,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                ],

                if (widget.loading) ...<Widget>[
                  MagicProgressIndicator(
                    type: ProgressIndicatorType.spinner,
                    mode: ProgressIndicatorMode.indeterminate,
                    size: AtomicSize.xs,
                    color: isNeutral ? ColorIntent.primary : ColorIntent.neutral,
                    ariaLabel: 'Loading',
                  ),
                  const SizedBox(width: 8),
                ],

                if (showThemeSwitcher) ...<Widget>[
                  IconButton(
                    tooltip: 'Theme mode: ${_effectiveThemeMode.name}',
                    onPressed: widget.disabled ? null : _cycleThemeMode,
                    icon: Icon(
                      _iconForThemeMode(_effectiveThemeMode),
                      color: fgColor,
                    ),
                  ),
                ],

                if (showNotifications) ...<Widget>[
                  MagicBadge(
                    content:
                        (widget.notificationCount != null &&
                            widget.notificationCount! > 0)
                        ? widget.notificationCount.toString()
                        : null,
                    hidden:
                        widget.notificationCount == null ||
                        widget.notificationCount! <= 0,
                    color: ColorIntent.error,
                    size: AtomicSize.sm,
                    child: IconButton(
                      tooltip:
                          (widget.notificationCount != null &&
                              widget.notificationCount! > 0)
                          ? 'Notifications (${widget.notificationCount} unread)'
                          : 'Notifications',
                      onPressed: widget.disabled
                          ? null
                          : widget.onNotificationClick,
                      icon: Icon(Icons.notifications, color: fgColor),
                    ),
                  ),
                ],

                if (showUserSection) ...<Widget>[
                  const SizedBox(width: 6),
                  if (widget.userMenuItems.isNotEmpty)
                    MagicMenu(
                      items: widget.userMenuItems,
                      triggerLabel: widget.userName ?? 'User menu',
                      triggerType: MenuTriggerType.icon,
                      triggerIcon: 'account_circle',
                      disabled: widget.disabled,
                      size: AtomicSize.sm,
                      onItemSelect: widget.onUserMenuSelect,
                    )
                  else
                    MagicAvatar(
                      name: widget.userName,
                      src: widget.userAvatarSrc,
                      size: AtomicSize.sm,
                      color: ColorIntent.secondary,
                    ),
                ],

                if (widget.actionsSlot != null) ...<Widget>[
                  const SizedBox(width: 8),
                  widget.actionsSlot!,
                ],
              ];

              if (isCompact) {
                return SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minWidth: constraints.maxWidth),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        brandWidget,
                        const SizedBox(width: 12),
                        if (widget.items.isNotEmpty) ...<Widget>[
                          navItemsRow,
                          const SizedBox(width: 8),
                        ],
                        ...utilityWidgets,
                      ],
                    ),
                  ),
                );
              }

              return Row(
                children: <Widget>[
                  brandWidget,
                  const SizedBox(width: 16),
                  if (widget.items.isNotEmpty)
                    Expanded(
                      child: SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        child: navItemsRow,
                      ),
                    )
                  else
                    const Spacer(),
                  ...utilityWidgets,
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}

