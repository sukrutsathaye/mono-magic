import 'package:flutter/material.dart';

import '../../atoms/badge/magic_badge.dart';
import '../../atoms/button/magic_button.dart';
import '../../atoms/chip/magic_chip.dart';
import '../../atoms/progress_indicator/magic_progress_indicator.dart';
import '../../interfaces/atomic_interfaces.dart';
import '../../molecules/card/magic_card.dart';
import '../../molecules/search_bar/magic_search_bar.dart';

/// Material 3 Flutter showcase catalog organism composing [MagicCard],
/// [MagicChip], [MagicBadge], [MagicProgressIndicator], [MagicSearchBar],
/// and [MagicButton] into a responsive, filterable grid.
class MagicShowcaseCatalog extends StatefulWidget {
  /// Creates a [MagicShowcaseCatalog] widget.
  const MagicShowcaseCatalog({
    super.key,
    required this.items,
    this.id,
    this.testId,
    this.ariaLabel,
    this.title,
    this.subtitle,
    this.categories,
    this.selectedCategory,
    this.onCategoryChange,
    this.searchable = false,
    this.searchQuery,
    this.searchPlaceholder = 'Search showcases...',
    this.onSearchChange,
    this.columns = 3,
    this.emptyMessage = 'No showcase items found.',
    this.loading = false,
    this.disabled = false,
    this.color = ColorIntent.primary,
    this.size = AtomicSize.md,
    this.onSelectItem,
    this.headerActions,
    this.cardFooterBuilder,
  });

  /// Optional unique identifier.
  final String? id;

  /// Optional automation test identifier.
  final String? testId;

  /// Optional semantic label for screen readers.
  final String? ariaLabel;

  /// Optional catalog section heading displayed above the filter toolbar.
  final String? title;

  /// Optional descriptive subtitle rendered beneath [title].
  final String? subtitle;

  /// Catalog items rendered as showcase cards in the responsive grid.
  final List<MagicShowcaseItem> items;

  /// Optional explicit list of category filter chip labels.
  final List<String>? categories;

  /// Controlled active category filter (`'All'` or null shows all items).
  final String? selectedCategory;

  /// Callback fired when a category filter chip is selected.
  final ValueChanged<String>? onCategoryChange;

  /// Renders an integrated [MagicSearchBar] filter toolbar when true.
  final bool searchable;

  /// Controlled search query string.
  final String? searchQuery;

  /// Placeholder text for the integrated search bar.
  final String searchPlaceholder;

  /// Callback fired when the search query changes.
  final ValueChanged<String>? onSearchChange;

  /// Maximum number of grid columns on wide viewports (`1`–`4`).
  final int columns;

  /// Message displayed when no catalog items match or [items] is empty.
  final String emptyMessage;

  /// Displays a loading indicator when true.
  final bool loading;

  /// Disables interactive filter, search, and card actions when true.
  final bool disabled;

  /// Semantic color intent applied to active filters and primary accents.
  final ColorIntent color;

  /// Standardized component density/size preset.
  final AtomicSize size;

  /// Callback fired when a catalog card's primary action is activated.
  final ValueChanged<MagicShowcaseItem>? onSelectItem;

  /// Optional custom action widget placed in the catalog header bar.
  final Widget? headerActions;

  /// Optional custom footer builder appended inside each showcase card.
  final Widget Function(BuildContext context, MagicShowcaseItem item)?
      cardFooterBuilder;

  @override
  State<MagicShowcaseCatalog> createState() => _MagicShowcaseCatalogState();
}

class _MagicShowcaseCatalogState extends State<MagicShowcaseCatalog> {
  static const String _allCategory = 'All';

  String _internalCategory = _allCategory;
  String _internalQuery = '';

  String get _activeCategory =>
      widget.selectedCategory ?? _internalCategory;

  String get _activeQuery => widget.searchQuery ?? _internalQuery;

  double get _gap {
    switch (widget.size) {
      case AtomicSize.xs:
        return 10;
      case AtomicSize.sm:
        return 14;
      case AtomicSize.md:
        return 18;
      case AtomicSize.lg:
        return 22;
      case AtomicSize.xl:
        return 26;
    }
  }

  List<String> _deriveCategories() {
    final source =
        (widget.categories != null && widget.categories!.isNotEmpty)
            ? widget.categories!
            : widget.items.map((item) => item.category).toList();
    final seen = <String>{_allCategory.toLowerCase()};
    final result = <String>[_allCategory];

    for (final raw in source) {
      final trimmed = raw.trim();
      if (trimmed.isEmpty) {
        continue;
      }
      final key = trimmed.toLowerCase();
      if (seen.add(key)) {
        result.add(trimmed);
      }
    }
    return result;
  }

  List<MagicShowcaseItem> _filterItems() {
    final normalizedCategory = _activeCategory.trim().toLowerCase();
    final normalizedQuery = _activeQuery.trim().toLowerCase();

    return widget.items.where((item) {
      if (normalizedCategory.isNotEmpty &&
          normalizedCategory != _allCategory.toLowerCase() &&
          item.category.trim().toLowerCase() != normalizedCategory) {
        return false;
      }
      if (normalizedQuery.isEmpty) {
        return true;
      }
      final haystack = <String>[
        item.title,
        if (item.packageName != null) item.packageName!,
        item.category,
        if (item.framework != null) item.framework!,
        if (item.description != null) item.description!,
        ...item.tags,
      ].join(' ').toLowerCase();

      return haystack.contains(normalizedQuery);
    }).toList();
  }

  double _clampMetric(double value) {
    if (value.isNaN || value.isInfinite) {
      return 0;
    }
    return value.clamp(0, 100).toDouble();
  }

  ColorIntent _resolveMetricColor(MagicShowcaseMetric metric) {
    final threshold = metric.threshold ?? 80;
    final clamped = _clampMetric(metric.value);
    if (clamped >= threshold) {
      return ColorIntent.success;
    }
    if (clamped >= (threshold - 15).clamp(0, 100)) {
      return ColorIntent.warning;
    }
    return ColorIntent.error;
  }

  ColorIntent _resolveStatusColor(MagicShowcaseStatus status) {
    switch (status) {
      case MagicShowcaseStatus.passing:
        return ColorIntent.success;
      case MagicShowcaseStatus.warning:
        return ColorIntent.warning;
      case MagicShowcaseStatus.failing:
        return ColorIntent.error;
      case MagicShowcaseStatus.pending:
        return ColorIntent.neutral;
    }
  }

  String _formatStatusLabel(MagicShowcaseStatus status) {
    switch (status) {
      case MagicShowcaseStatus.passing:
        return 'Passing';
      case MagicShowcaseStatus.warning:
        return 'Warning';
      case MagicShowcaseStatus.failing:
        return 'Failing';
      case MagicShowcaseStatus.pending:
        return 'Pending';
    }
  }

  void _handleCategorySelected(ChipItem chip, bool selected) {
    if (widget.disabled) {
      return;
    }
    final next = selected ? (chip.id ?? chip.label) : _allCategory;
    if (widget.selectedCategory == null) {
      setState(() => _internalCategory = next);
    }
    widget.onCategoryChange?.call(next);
  }

  void _handleSearchChanged(String query) {
    if (widget.disabled) {
      return;
    }
    if (widget.searchQuery == null) {
      setState(() => _internalQuery = query);
    }
    widget.onSearchChange?.call(query);
  }

  Widget _buildCard(BuildContext context, MagicShowcaseItem item) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final hasPrimary =
        item.primaryHref != null ||
        item.primaryLabel != null ||
        widget.onSelectItem != null;
    final hasSecondary =
        item.secondaryHref != null || item.secondaryLabel != null;
    final customFooter = widget.cardFooterBuilder?.call(context, item);
    final meta = <String>[
      if (item.packageName != null && item.packageName!.isNotEmpty)
        item.packageName!,
      if (item.framework != null && item.framework!.isNotEmpty)
        item.framework!,
    ].join(' • ');

    return Opacity(
      opacity: widget.disabled ? 0.65 : 1.0,
      child: MagicCard(
        testId: 'showcase-card-${item.id}',
        appearance: CardAppearance.outlined,
        disabled: widget.disabled,
        headerSlot: Padding(
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 4),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      item.title,
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    if (meta.isNotEmpty)
                      Padding(
                        padding: const EdgeInsets.only(top: 2),
                        child: Text(
                          meta,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              if (item.status != null) ...<Widget>[
                const SizedBox(width: 8),
                Container(
                  key: ValueKey<String>('showcase-status-${item.id}'),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: colorScheme.surfaceContainerLow,
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: colorScheme.outlineVariant),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: <Widget>[
                      MagicBadge(
                        color: _resolveStatusColor(item.status!),
                        size: AtomicSize.sm,
                        ariaLabel:
                            '${item.title} status: ${_formatStatusLabel(item.status!)}',
                        child: const SizedBox(width: 6, height: 6),
                      ),
                      const SizedBox(width: 6),
                      Text(
                        _formatStatusLabel(item.status!),
                        style: theme.textTheme.labelSmall?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
        footerSlot: (hasPrimary || hasSecondary || customFooter != null)
            ? Padding(
                padding: const EdgeInsets.fromLTRB(16, 6, 16, 14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: <Widget>[
                        if (hasPrimary)
                          MagicButton(
                            testId: 'showcase-primary-${item.id}',
                            variant: ButtonVariant.filled,
                            color: widget.color,
                            size: AtomicSize.sm,
                            disabled: widget.disabled,
                            label: item.primaryLabel ?? 'Open',
                            onPressed: widget.disabled
                                ? null
                                : () => widget.onSelectItem?.call(item),
                          ),
                        if (hasSecondary)
                          MagicButton(
                            testId: 'showcase-secondary-${item.id}',
                            variant: ButtonVariant.outlined,
                            color: widget.color,
                            size: AtomicSize.sm,
                            disabled: widget.disabled,
                            label: item.secondaryLabel ?? 'Details',
                            onPressed: widget.disabled ? null : () {},
                          ),
                      ],
                    ),
                    if (customFooter != null) ...<Widget>[
                      const SizedBox(height: 8),
                      customFooter,
                    ],
                  ],
                ),
              )
            : null,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            if (item.description != null && item.description!.isNotEmpty)
              Text(
                item.description!,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
            if (item.tags.isNotEmpty) ...<Widget>[
              const SizedBox(height: 10),
              MagicChip(
                variant: ChipVariant.basic,
                size: AtomicSize.xs,
                disabled: widget.disabled,
                chips: item.tags
                    .map(
                      (tag) => ChipItem(
                        id: '${item.id}-$tag',
                        label: tag,
                      ),
                    )
                    .toList(),
              ),
            ],
            if (item.metrics.isNotEmpty) ...<Widget>[
              const SizedBox(height: 12),
              for (final metric in item.metrics)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: <Widget>[
                          Flexible(
                            child: Text(
                              metric.label,
                              overflow: TextOverflow.ellipsis,
                              style: theme.textTheme.labelSmall?.copyWith(
                                color: colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            '${_clampMetric(metric.value).round()}%',
                            style: theme.textTheme.labelSmall?.copyWith(
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      MagicProgressIndicator(
                        type: ProgressIndicatorType.bar,
                        mode: ProgressIndicatorMode.determinate,
                        value: _clampMetric(metric.value),
                        color: _resolveMetricColor(metric),
                        size: AtomicSize.sm,
                        ariaLabel:
                            '${item.title} ${metric.label} ${_clampMetric(metric.value).round()}%',
                      ),
                    ],
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final categories = _deriveCategories();
    final filteredItems = _filterItems();
    final activeCategoryLower = _activeCategory.trim().toLowerCase();
    final categoryChips = categories
        .map(
          (cat) => ChipItem(
            id: cat,
            label: cat,
            selected: cat.toLowerCase() == activeCategoryLower,
          ),
        )
        .toList();

    return Semantics(
      container: true,
      label: widget.ariaLabel ?? widget.title ?? 'Showcase catalog',
      child: LayoutBuilder(
        builder: (context, constraints) {
          final maxWidth = constraints.maxWidth.isFinite
              ? constraints.maxWidth
              : MediaQuery.sizeOf(context).width;
          final clampedColumns = widget.columns.clamp(1, 4);
          final effectiveColumns = maxWidth < 600
              ? 1
              : maxWidth < 960
                  ? (clampedColumns < 2 ? clampedColumns : 2)
                  : clampedColumns;
          final itemWidth = effectiveColumns == 1
              ? maxWidth
              : ((maxWidth - (_gap * (effectiveColumns - 1))) /
                      effectiveColumns)
                  .clamp(160.0, maxWidth);

          return Column(
            key: ValueKey<String>(widget.testId ?? 'magic-showcase-catalog'),
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              if (widget.title != null ||
                  widget.subtitle != null ||
                  widget.headerActions != null) ...<Widget>[
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 12,
                  runSpacing: 8,
                  children: <Widget>[
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        if (widget.title != null)
                          Text(
                            widget.title!,
                            style: theme.textTheme.headlineSmall?.copyWith(
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        if (widget.subtitle != null)
                          Padding(
                            padding: const EdgeInsets.only(top: 4),
                            child: Text(
                              widget.subtitle!,
                              style: theme.textTheme.bodyMedium?.copyWith(
                                color: colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ),
                      ],
                    ),
                    if (widget.headerActions != null) widget.headerActions!,
                  ],
                ),
                SizedBox(height: _gap),
              ],
              if (categories.length > 1 || widget.searchable) ...<Widget>[
                if (maxWidth < 640)
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: <Widget>[
                      if (categories.length > 1)
                        MagicChip(
                          testId: 'showcase-catalog-categories',
                          ariaLabel: 'Filter by category',
                          variant: ChipVariant.selectable,
                          multiple: false,
                          color: widget.color,
                          size: AtomicSize.sm,
                          disabled: widget.disabled,
                          chips: categoryChips,
                          onSelectionChanged: _handleCategorySelected,
                        ),
                      if (categories.length > 1 && widget.searchable)
                        const SizedBox(height: 12),
                      if (widget.searchable)
                        MagicSearchBar(
                          testId: 'showcase-catalog-search',
                          label: '',
                          ariaLabel: widget.searchPlaceholder,
                          placeholder: widget.searchPlaceholder,
                          query: _activeQuery,
                          disabled: widget.disabled,
                          size: widget.size == AtomicSize.xl
                              ? AtomicSize.lg
                              : widget.size,
                          buttonColor: widget.color,
                          onQueryChanged: _handleSearchChanged,
                          onSubmitted: _handleSearchChanged,
                        ),
                    ],
                  )
                else
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: <Widget>[
                      if (categories.length > 1)
                        Expanded(
                          child: MagicChip(
                            testId: 'showcase-catalog-categories',
                            ariaLabel: 'Filter by category',
                            variant: ChipVariant.selectable,
                            multiple: false,
                            color: widget.color,
                            size: AtomicSize.sm,
                            disabled: widget.disabled,
                            chips: categoryChips,
                            onSelectionChanged: _handleCategorySelected,
                          ),
                        ),
                      if (categories.length > 1 && widget.searchable)
                        const SizedBox(width: 16),
                      if (widget.searchable)
                        SizedBox(
                          width: 300,
                          child: MagicSearchBar(
                            testId: 'showcase-catalog-search',
                            label: '',
                            ariaLabel: widget.searchPlaceholder,
                            placeholder: widget.searchPlaceholder,
                            query: _activeQuery,
                            disabled: widget.disabled,
                            size: widget.size == AtomicSize.xl
                                ? AtomicSize.lg
                                : widget.size,
                            buttonColor: widget.color,
                            onQueryChanged: _handleSearchChanged,
                            onSubmitted: _handleSearchChanged,
                          ),
                        ),
                    ],
                  ),
                SizedBox(height: _gap),
              ],
              if (widget.loading) ...<Widget>[
                MagicProgressIndicator(
                  testId: 'showcase-catalog-loading',
                  type: ProgressIndicatorType.bar,
                  mode: ProgressIndicatorMode.indeterminate,
                  color: widget.color,
                  size: AtomicSize.sm,
                  ariaLabel: 'Loading showcase catalog',
                ),
                SizedBox(height: _gap),
              ],
              if (filteredItems.isEmpty)
                Container(
                  key: const ValueKey<String>('showcase-catalog-empty'),
                  padding: const EdgeInsets.all(28),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: colorScheme.surfaceContainerLow,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: colorScheme.outlineVariant),
                  ),
                  child: Text(
                    widget.emptyMessage,
                    textAlign: TextAlign.center,
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: colorScheme.onSurfaceVariant,
                    ),
                  ),
                )
              else
                Wrap(
                  key: const ValueKey<String>('showcase-catalog-grid'),
                  spacing: _gap,
                  runSpacing: _gap,
                  children: <Widget>[
                    for (final item in filteredItems)
                      SizedBox(
                        width: itemWidth,
                        child: _buildCard(context, item),
                      ),
                  ],
                ),
            ],
          );
        },
      ),
    );
  }
}
