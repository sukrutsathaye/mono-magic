/// Material 3 [MagicSidebar] Atomic Design organism widget.
library;

import 'package:flutter/material.dart';

import '../../atoms/badge/magic_badge.dart';
import '../../atoms/button/magic_button.dart';
import '../../atoms/progress_indicator/magic_progress_indicator.dart';
import '../../atoms/tool_tip/magic_tool_tip.dart';
import '../../core/magic_icon.dart';
import '../../interfaces/atomic_interfaces.dart';
import '../../molecules/accordion/magic_accordion.dart';
import '../../molecules/list_item/magic_list_item.dart';
import '../../theme/magic_theme.dart';

class _FlattenedSidebarEntry {
  const _FlattenedSidebarEntry({
    required this.item,
    required this.depth,
    required this.key,
  });

  final MagicSidebarItem item;
  final int depth;
  final String key;
}

const int _kMaxNestingDepth = 4;

List<_FlattenedSidebarEntry> _flattenSidebarItems(
  List<MagicSidebarItem> items, {
  int depth = 0,
  Set<String> visited = const <String>{},
  String pathPrefix = '',
}) {
  if (depth > _kMaxNestingDepth) {
    return const <_FlattenedSidebarEntry>[];
  }
  final result = <_FlattenedSidebarEntry>[];
  for (final item in items) {
    if (visited.contains(item.id)) {
      continue;
    }
    final nextVisited = <String>{...visited, item.id};
    final key = pathPrefix.isEmpty ? item.id : '$pathPrefix/${item.id}';
    result.add(_FlattenedSidebarEntry(item: item, depth: depth, key: key));
    if (item.children.isNotEmpty && depth < _kMaxNestingDepth) {
      result.addAll(
        _flattenSidebarItems(
          item.children,
          depth: depth + 1,
          visited: nextVisited,
          pathPrefix: key,
        ),
      );
    }
  }
  return result;
}

/// Material 3 navigation drawer organism supporting `persistent`, `mini`, and
/// `modal` layouts, nested navigation items with cycle/depth guards,
/// collapsible groups, and active route highlighting.
///
/// Mirrors `SidebarOrganismProps` from `@mono-magic/atomic-design-interfaces`.
class MagicSidebar extends StatefulWidget {
  /// Creates a [MagicSidebar].
  const MagicSidebar({
    super.key,
    this.id,
    this.testId,
    this.ariaLabel = 'Sidebar navigation',
    this.variant = MagicSidebarVariant.persistent,
    this.position = MagicSidebarPosition.left,
    this.open,
    this.collapsed,
    this.defaultCollapsed,
    this.width = 260,
    this.collapsedWidth = 72,
    this.headerTitle,
    this.headerSubtitle,
    this.headerLogo,
    this.headerLogoName,
    this.footerContent,
    this.items = const <MagicSidebarItem>[],
    this.groups = const <MagicSidebarGroup>[],
    this.activeItemId,
    this.expandedGroupIds,
    this.showCollapseToggle = false,
    this.disablePortal = false,
    this.color = ColorIntent.primary,
    this.size = AtomicSize.md,
    this.disabled = false,
    this.loading = false,
    this.onOpenChange,
    this.onCollapsedChange,
    this.onSelect,
    this.onExpandedGroupsChange,
  });

  /// Optional logical identifier.
  final String? id;

  /// Optional test key mapped to `ValueKey<String>`.
  final String? testId;

  /// Accessible screen-reader label for the navigation region.
  final String ariaLabel;

  /// Drawer layout variant (`persistent`, `mini`, or `modal`).
  final MagicSidebarVariant variant;

  /// Viewport anchor edge (`left` or `right`).
  final MagicSidebarPosition position;

  /// Controlled drawer visibility state.
  final bool? open;

  /// Controlled mini-rail collapsed state.
  final bool? collapsed;

  /// Initial collapsed state when uncontrolled.
  final bool? defaultCollapsed;

  /// Expanded width in logical pixels.
  final double width;

  /// Collapsed mini-rail width in logical pixels.
  final double collapsedWidth;

  /// Primary brand or section title rendered in the header.
  final String? headerTitle;

  /// Optional supporting subtitle rendered in the header.
  final String? headerSubtitle;

  /// Optional custom header brand logo widget.
  final Widget? headerLogo;

  /// Optional Material icon name for the header logo.
  final String? headerLogoName;

  /// Optional custom footer widget rendered at the bottom of the sidebar.
  final Widget? footerContent;

  /// Flat or nested top-level navigation items.
  final List<MagicSidebarItem> items;

  /// Grouped (optionally collapsible) navigation sections.
  final List<MagicSidebarGroup> groups;

  /// Controlled active navigation item identifier.
  final String? activeItemId;

  /// Controlled list of expanded collapsible group identifiers.
  final List<String>? expandedGroupIds;

  /// Renders a collapse/expand toggle button when true.
  final bool showCollapseToggle;

  /// Renders modal drawer inline with a scrim container when true.
  final bool disablePortal;

  /// Semantic color intent applied to active highlights and accents.
  final ColorIntent color;

  /// Standardized component density/size preset.
  final AtomicSize size;

  /// Disables interactive controls across the sidebar when true.
  final bool disabled;

  /// Displays a loading indicator inside the sidebar when true.
  final bool loading;

  /// Callback fired when drawer visibility changes.
  final ValueChanged<bool>? onOpenChange;

  /// Callback fired when collapsed state changes.
  final ValueChanged<bool>? onCollapsedChange;

  /// Callback fired when an enabled navigation item is selected.
  final ValueChanged<MagicSidebarItem>? onSelect;

  /// Callback fired when expanded group IDs change.
  final ValueChanged<List<String>>? onExpandedGroupsChange;

  @override
  State<MagicSidebar> createState() => _MagicSidebarState();
}

class _MagicSidebarState extends State<MagicSidebar> {
  late bool _internalOpen;
  late bool _internalCollapsed;
  late List<String> _internalExpandedGroups;

  @override
  void initState() {
    super.initState();
    _internalOpen = widget.open ?? widget.variant != MagicSidebarVariant.modal;
    _internalCollapsed =
        widget.collapsed ??
        widget.defaultCollapsed ??
        widget.variant == MagicSidebarVariant.mini;
    _internalExpandedGroups = widget.expandedGroupIds != null
        ? List<String>.from(widget.expandedGroupIds!)
        : widget.groups
            .where((g) => g.collapsible && g.defaultExpanded)
            .map((g) => g.id)
            .toList();
  }

  bool get _isOpen => widget.open ?? _internalOpen;
  bool get _isCollapsed => widget.collapsed ?? _internalCollapsed;
  bool get _effectiveCollapsed =>
      widget.variant != MagicSidebarVariant.modal && _isCollapsed;

  List<String> get _currentExpandedGroups =>
      widget.expandedGroupIds ?? _internalExpandedGroups;

  bool _isItemActive(MagicSidebarItem item) {
    if (widget.activeItemId != null) {
      return item.id == widget.activeItemId;
    }
    return item.active;
  }

  void _setOpen(bool next) {
    if (widget.open == null) {
      setState(() => _internalOpen = next);
    }
    widget.onOpenChange?.call(next);
  }

  void _handleSelectItem(MagicSidebarItem item) {
    if (widget.disabled || item.disabled) {
      return;
    }
    widget.onSelect?.call(item);
    if (widget.variant == MagicSidebarVariant.modal) {
      _setOpen(false);
    }
  }

  void _handleToggleCollapse() {
    if (widget.disabled) {
      return;
    }
    final next = !_isCollapsed;
    if (widget.collapsed == null) {
      setState(() => _internalCollapsed = next);
    }
    widget.onCollapsedChange?.call(next);
  }

  void _handleCloseModal() {
    if (widget.disabled) {
      return;
    }
    _setOpen(false);
  }

  void _handleGroupToggle(String groupId, List<String> nextExpanded) {
    final expandedNow = nextExpanded.contains(groupId);
    final updated = List<String>.from(_currentExpandedGroups);
    if (expandedNow) {
      if (!updated.contains(groupId)) {
        updated.add(groupId);
      }
    } else {
      updated.remove(groupId);
    }
    if (widget.expandedGroupIds == null) {
      setState(() => _internalExpandedGroups = updated);
    }
    widget.onExpandedGroupsChange?.call(updated);
  }

  Widget _buildNavItem(BuildContext context, _FlattenedSidebarEntry entry) {
    final item = entry.item;
    final active = _isItemActive(item);
    final itemDisabled = widget.disabled || item.disabled;
    final hasBadge = item.badgeCount != null && item.badgeCount! > 0;

    if (_effectiveCollapsed) {
      final iconButton = MagicButton(
        kind: ButtonKind.icon,
        variant: active ? ButtonVariant.tonal : ButtonVariant.text,
        color: active ? widget.color : ColorIntent.neutral,
        size: widget.size,
        label: item.label,
        leadingIconName: item.icon ?? 'circle',
        ariaLabel: item.label,
        disabled: itemDisabled,
        testId: widget.testId != null ? '${widget.testId}-item-${item.id}' : null,
        onPressed: () => _handleSelectItem(item),
      );

      return Padding(
        key: ValueKey<String>(entry.key),
        padding: const EdgeInsets.symmetric(vertical: 2),
        child: Center(
          child: MagicToolTip(
            message: item.tooltip ?? item.label,
            position: widget.position == MagicSidebarPosition.left
                ? ToolTipPosition.right
                : ToolTipPosition.left,
            child: hasBadge
                ? MagicBadge(
                    content: item.badgeCount,
                    color: item.badgeColor ?? widget.color,
                    size: AtomicSize.xs,
                    child: iconButton,
                  )
                : iconButton,
          ),
        ),
      );
    }

    return Padding(
      key: ValueKey<String>(entry.key),
      padding: EdgeInsets.only(left: entry.depth * 16.0),
      child: MagicListItem(
        primaryText: item.label,
        leadingIcon: item.icon,
        trailingBadge: hasBadge ? item.badgeCount : null,
        selected: active,
        selectable: true,
        interactive: !itemDisabled,
        disabled: itemDisabled,
        color: widget.color,
        size: widget.size,
        testId: widget.testId != null ? '${widget.testId}-item-${item.id}' : null,
        onTap: () => _handleSelectItem(item),
      ),
    );
  }

  Widget _buildGroup(BuildContext context, MagicSidebarGroup group) {
    final entries = _flattenSidebarItems(group.items);
    final theme = Theme.of(context);

    if (_effectiveCollapsed) {
      return Column(
        key: ValueKey<String>(group.id),
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Divider(height: 12),
          ...entries.map((e) => _buildNavItem(context, e)),
        ],
      );
    }

    if (group.collapsible) {
      final isExpanded = _currentExpandedGroups.contains(group.id);
      return Padding(
        key: ValueKey<String>(group.id),
        padding: const EdgeInsets.symmetric(vertical: 2),
        child: MagicAccordion(
          items: <AccordionItem>[
            AccordionItem(
              id: group.id,
              title: group.title ?? group.id,
              iconName: group.icon,
              disabled: widget.disabled,
            ),
          ],
          multiple: true,
          appearance: AccordionAppearance.outlined,
          size: widget.size,
          expandedIds: isExpanded ? <String>[group.id] : const <String>[],
          onExpandedChange: (next) => _handleGroupToggle(group.id, next),
          contentBuilder: (context, item, index) => Column(
            mainAxisSize: MainAxisSize.min,
            children: entries.map((e) => _buildNavItem(context, e)).toList(),
          ),
        ),
      );
    }

    return Padding(
      key: ValueKey<String>(group.id),
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          if (group.title != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 0, 12, 4),
              child: Row(
                children: <Widget>[
                  if (group.icon != null) ...<Widget>[
                    MagicIcon(
                      iconName: group.icon,
                      size: 14,
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                    const SizedBox(width: 6),
                  ],
                  Text(
                    group.title!.toUpperCase(),
                    style: theme.textTheme.labelSmall?.copyWith(
                      fontWeight: FontWeight.w700,
                      letterSpacing: 0.8,
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                ],
              ),
            ),
          ...entries.map((e) => _buildNavItem(context, e)),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (!_isOpen) {
      return const SizedBox.shrink();
    }

    final theme = Theme.of(context);
    final intent = MagicTheme.resolveIntent(context, widget.color);
    final resolvedWidth =
        _effectiveCollapsed ? widget.collapsedWidth : widget.width;
    final topEntries = _flattenSidebarItems(widget.items);
    final showHeader =
        widget.headerTitle != null ||
        widget.headerSubtitle != null ||
        widget.headerLogo != null ||
        widget.headerLogoName != null ||
        widget.showCollapseToggle ||
        widget.variant == MagicSidebarVariant.modal;

    final surface = Semantics(
      label: widget.ariaLabel,
      enabled: !widget.disabled,
      container: true,
      child: Opacity(
        opacity: widget.disabled ? 0.65 : 1.0,
        child: Container(
          key: widget.testId != null ? ValueKey<String>(widget.testId!) : null,
          width: resolvedWidth,
          decoration: BoxDecoration(
            color: theme.colorScheme.surface,
            border: Border(
              right: widget.position == MagicSidebarPosition.left
                  ? BorderSide(color: theme.colorScheme.outlineVariant)
                  : BorderSide.none,
              left: widget.position == MagicSidebarPosition.right
                  ? BorderSide(color: theme.colorScheme.outlineVariant)
                  : BorderSide.none,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              if (widget.loading)
                MagicProgressIndicator(
                  type: ProgressIndicatorType.bar,
                  mode: ProgressIndicatorMode.indeterminate,
                  color: widget.color,
                  size: AtomicSize.xs,
                ),
              if (showHeader)
                Container(
                  padding: EdgeInsets.symmetric(
                    horizontal: _effectiveCollapsed ? 6 : 12,
                    vertical: 10,
                  ),
                  decoration: BoxDecoration(
                    border: Border(
                      bottom: BorderSide(
                        color: theme.colorScheme.outlineVariant,
                      ),
                    ),
                  ),
                  child: Row(
                    mainAxisAlignment: _effectiveCollapsed
                        ? MainAxisAlignment.center
                        : MainAxisAlignment.spaceBetween,
                    children: <Widget>[
                      Flexible(
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: <Widget>[
                            if (widget.headerLogo != null)
                              widget.headerLogo!
                            else if (widget.headerLogoName != null)
                              MagicIcon(
                                iconName: widget.headerLogoName,
                                size: 20,
                                color: intent.main,
                              ),
                            if (!_effectiveCollapsed &&
                                (widget.headerTitle != null ||
                                    widget.headerSubtitle != null)) ...<Widget>[
                              const SizedBox(width: 8),
                              Flexible(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  mainAxisSize: MainAxisSize.min,
                                  children: <Widget>[
                                    if (widget.headerTitle != null)
                                      Text(
                                        widget.headerTitle!,
                                        overflow: TextOverflow.ellipsis,
                                        style: theme.textTheme.titleSmall
                                            ?.copyWith(
                                              fontWeight: FontWeight.w700,
                                            ),
                                      ),
                                    if (widget.headerSubtitle != null)
                                      Text(
                                        widget.headerSubtitle!,
                                        overflow: TextOverflow.ellipsis,
                                        style: theme.textTheme.bodySmall
                                            ?.copyWith(
                                              color: theme
                                                  .colorScheme
                                                  .onSurfaceVariant,
                                            ),
                                      ),
                                  ],
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                      if (widget.showCollapseToggle &&
                          widget.variant != MagicSidebarVariant.modal)
                        MagicButton(
                          kind: ButtonKind.icon,
                          variant: ButtonVariant.text,
                          color: ColorIntent.neutral,
                          size: AtomicSize.sm,
                          label: _effectiveCollapsed
                              ? 'Expand sidebar'
                              : 'Collapse sidebar',
                          leadingIconName: _effectiveCollapsed
                              ? 'chevron_right'
                              : 'chevron_left',
                          ariaLabel: _effectiveCollapsed
                              ? 'Expand sidebar'
                              : 'Collapse sidebar',
                          disabled: widget.disabled,
                          testId: widget.testId != null
                              ? '${widget.testId}-collapse-toggle'
                              : null,
                          onPressed: _handleToggleCollapse,
                        ),
                      if (widget.variant == MagicSidebarVariant.modal)
                        MagicButton(
                          kind: ButtonKind.icon,
                          variant: ButtonVariant.text,
                          color: ColorIntent.neutral,
                          size: AtomicSize.sm,
                          label: 'Close sidebar',
                          leadingIconName: 'close',
                          ariaLabel: 'Close sidebar',
                          disabled: widget.disabled,
                          testId: widget.testId != null
                              ? '${widget.testId}-close'
                              : null,
                          onPressed: _handleCloseModal,
                        ),
                    ],
                  ),
                ),
              Padding(
                padding: EdgeInsets.all(_effectiveCollapsed ? 4 : 8),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  mainAxisSize: MainAxisSize.min,
                  children: <Widget>[
                    ...topEntries.map((e) => _buildNavItem(context, e)),
                    ...widget.groups.map((g) => _buildGroup(context, g)),
                  ],
                ),
              ),
              if (widget.footerContent != null && !_effectiveCollapsed)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 10,
                  ),
                  decoration: BoxDecoration(
                    border: Border(
                      top: BorderSide(color: theme.colorScheme.outlineVariant),
                    ),
                  ),
                  child: widget.footerContent!,
                ),
            ],
          ),
        ),
      ),
    );

    if (widget.variant == MagicSidebarVariant.modal) {
      return Container(
        key: widget.testId != null
            ? ValueKey<String>('${widget.testId}-modal-inline')
            : null,
        color: Colors.black.withValues(alpha: 0.35),
        child: Row(
          mainAxisAlignment: widget.position == MagicSidebarPosition.right
              ? MainAxisAlignment.end
              : MainAxisAlignment.start,
          children: <Widget>[surface],
        ),
      );
    }

    return surface;
  }
}
