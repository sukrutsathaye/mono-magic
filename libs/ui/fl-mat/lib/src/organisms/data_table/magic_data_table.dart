/// Material 3 responsive data table organism supporting sorting, search,
/// selection, expandable row drill-down, and pagination.
library;

import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../atoms/progress_indicator/magic_progress_indicator.dart';
import '../../interfaces/atomic_interfaces.dart';
import '../../molecules/pagination/magic_pagination.dart';
import '../../molecules/search_bar/magic_search_bar.dart';
import '../../theme/magic_theme.dart';

/// Material 3 Flutter implementation of `MagicDataTable` (Organism).
///
/// Mirrors `DataTableOrganismProps<T>` / `MagicDataTableProps<T>` from
/// `@mono-magic/atomic-design-interfaces` and composes [MagicSearchBar],
/// [MagicPagination], and [MagicProgressIndicator] inside a responsive
/// horizontally scrollable table layout that prevents overflow on compact
/// mobile viewports (`390x844`).
class MagicDataTable<T> extends StatefulWidget {
  /// Creates a [MagicDataTable].
  const MagicDataTable({
    super.key,
    required this.columns,
    required this.rows,
    this.rowKey,
    this.id,
    this.testId,
    this.ariaLabel,
    this.sortBy,
    this.sortDirection,
    this.onSortChange,
    this.searchable = false,
    this.searchQuery,
    this.searchPlaceholder = 'Filter rows...',
    this.onSearchChange,
    this.paginated = false,
    this.page,
    this.pageSize = 10,
    this.totalItems,
    this.onPageChange,
    this.selectable = false,
    this.selectedRowKeys,
    this.onSelectedRowKeysChange,
    this.expandable = false,
    this.expandedRowKeys,
    this.onExpandedRowKeysChange,
    this.loading = false,
    this.emptyMessage = 'No matching records found.',
    this.dense = false,
    this.disabled = false,
    this.color = ColorIntent.primary,
    this.size = AtomicSize.md,
    this.caption,
    this.onRowClick,
    this.cellBuilder,
    this.expandedRowBuilder,
    this.toolbarActions,
  });

  /// Column definitions rendered in the table header and body.
  final List<MagicDataTableColumn<T>> columns;

  /// Data rows rendered in the table body.
  final List<T> rows;

  /// Optional stable key extractor for each row.
  final String Function(T row, int index)? rowKey;

  /// Optional logical identifier.
  final String? id;

  /// Optional test key mapped to `ValueKey<String>` on the root container.
  final String? testId;

  /// Optional accessible semantics label.
  final String? ariaLabel;

  /// Controlled active sort column ID.
  final String? sortBy;

  /// Controlled active sort direction.
  final MagicSortDirection? sortDirection;

  /// Callback fired when a sortable column header is activated.
  final void Function(String columnId, MagicSortDirection direction)?
  onSortChange;

  /// Renders an integrated [MagicSearchBar] toolbar when true.
  final bool searchable;

  /// Controlled search query string.
  final String? searchQuery;

  /// Placeholder text for the integrated search bar.
  final String searchPlaceholder;

  /// Callback fired when the search query changes.
  final ValueChanged<String>? onSearchChange;

  /// Enables pagination footer ([MagicPagination]) when true.
  final bool paginated;

  /// Controlled 1-indexed active page number.
  final int? page;

  /// Number of rows displayed per page.
  final int pageSize;

  /// Optional total row count for server-side pagination.
  final int? totalItems;

  /// Callback fired when the active 1-indexed page changes.
  final ValueChanged<int>? onPageChange;

  /// Enables row selection checkboxes when true.
  final bool selectable;

  /// Controlled list of selected row keys.
  final List<String>? selectedRowKeys;

  /// Callback fired when selected row keys change.
  final ValueChanged<List<String>>? onSelectedRowKeysChange;

  /// Enables expandable row toggle controls and detail panels when true.
  final bool expandable;

  /// Controlled list of currently expanded row keys.
  final List<String>? expandedRowKeys;

  /// Callback fired when expanded row keys change.
  final ValueChanged<List<String>>? onExpandedRowKeysChange;

  /// Displays a loading indicator bar when true.
  final bool loading;

  /// Message displayed when no rows match or the dataset is empty.
  final String emptyMessage;

  /// Reduces vertical padding for compact density when true.
  final bool dense;

  /// Disables interactive controls across the table when true.
  final bool disabled;

  /// Semantic color intent applied to accents and highlights.
  final ColorIntent color;

  /// Standardized component size preset.
  final AtomicSize size;

  /// Optional heading caption displayed in the table toolbar.
  final String? caption;

  /// Callback fired when a data row is tapped.
  final void Function(T row, int index)? onRowClick;

  /// Optional custom cell builder invoked per row and column.
  final Widget Function(
    BuildContext context,
    T row,
    MagicDataTableColumn<T> column,
    int index,
  )?
  cellBuilder;

  /// Optional expandable detail panel builder rendered beneath an expanded row.
  final Widget Function(BuildContext context, T row, int index)?
  expandedRowBuilder;

  /// Optional trailing toolbar actions widget.
  final Widget? toolbarActions;

  @override
  State<MagicDataTable<T>> createState() => _MagicDataTableState<T>();
}

class _MagicDataTableState<T> extends State<MagicDataTable<T>> {
  String? _localSortBy;
  MagicSortDirection _localSortDir = MagicSortDirection.asc;
  String _localQuery = '';
  int _localPage = 1;
  List<String> _localSelectedKeys = <String>[];
  List<String> _localExpandedKeys = <String>[];

  String? get _activeSortBy => widget.sortBy ?? _localSortBy;
  MagicSortDirection get _activeSortDir =>
      widget.sortDirection ?? _localSortDir;
  String get _activeQuery => widget.searchQuery ?? _localQuery;
  int get _activePage => widget.page ?? _localPage;
  List<String> get _selectedKeys =>
      widget.selectedRowKeys ?? _localSelectedKeys;
  List<String> get _expandedKeys =>
      widget.expandedRowKeys ?? _localExpandedKeys;

  String _resolveKey(T row, int index) {
    if (widget.rowKey != null) return widget.rowKey!(row, index);
    if (row is Map && row['id'] != null) return '${row['id']}';
    return '$index';
  }

  Object? _readCellValue(T row, MagicDataTableColumn<T> column) {
    if (column.valueGetter != null) return column.valueGetter!(row);
    if (row is Map) {
      return row[column.accessorKey ?? column.id];
    }
    return null;
  }

  List<T> _computeFilteredRows() {
    if (!widget.searchable) return widget.rows;
    final query = _activeQuery.trim().toLowerCase();
    if (query.isEmpty) return widget.rows;
    return widget.rows.where((row) {
      for (final col in widget.columns) {
        final val = _readCellValue(row, col);
        if (val != null && '$val'.toLowerCase().contains(query)) {
          return true;
        }
      }
      return false;
    }).toList();
  }

  List<T> _computeSortedRows(List<T> source) {
    final sortId = _activeSortBy;
    if (sortId == null) return source;
    MagicDataTableColumn<T>? targetCol;
    for (final col in widget.columns) {
      if (col.id == sortId) {
        targetCol = col;
        break;
      }
    }
    if (targetCol == null) return source;
    final factor = _activeSortDir == MagicSortDirection.desc ? -1 : 1;
    final copy = List<T>.from(source);
    copy.sort((a, b) {
      final av = _readCellValue(a, targetCol!);
      final bv = _readCellValue(b, targetCol);
      if (av == bv) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (av is num && bv is num) {
        return av.compareTo(bv) * factor;
      }
      return '$av'.compareTo('$bv') * factor;
    });
    return copy;
  }

  List<T> _computeVisibleRows(List<T> sorted) {
    if (!widget.paginated) return sorted;
    final safeSize = math.max(1, widget.pageSize);
    final total = widget.totalItems;
    if (total != null && total > sorted.length && sorted.length <= safeSize) {
      return sorted;
    }
    final start = math.max(0, (math.max(1, _activePage) - 1) * safeSize);
    if (start >= sorted.length) return <T>[];
    final end = math.min(sorted.length, start + safeSize);
    return sorted.sublist(start, end);
  }

  void _handleSort(String columnId) {
    if (widget.disabled) return;
    final nextDir =
        _activeSortBy == columnId && _activeSortDir == MagicSortDirection.asc
        ? MagicSortDirection.desc
        : MagicSortDirection.asc;
    setState(() {
      _localSortBy = columnId;
      _localSortDir = nextDir;
    });
    widget.onSortChange?.call(columnId, nextDir);
  }

  void _handleSearchChanged(String query) {
    setState(() {
      _localQuery = query;
      _localPage = 1;
    });
    widget.onSearchChange?.call(query);
  }

  void _handlePageChanged(int nextPage) {
    setState(() => _localPage = nextPage);
    widget.onPageChange?.call(nextPage);
  }

  void _handleToggleSelectAll(List<String> visibleKeys, bool allSelected) {
    if (widget.disabled) return;
    final current = List<String>.from(_selectedKeys);
    final List<String> next;
    if (allSelected) {
      next = current.where((k) => !visibleKeys.contains(k)).toList();
    } else {
      final merged = <String>{...current, ...visibleKeys};
      next = merged.toList();
    }
    setState(() => _localSelectedKeys = next);
    widget.onSelectedRowKeysChange?.call(next);
  }

  void _handleToggleSelectRow(String key) {
    if (widget.disabled) return;
    final next = _selectedKeys.contains(key)
        ? _selectedKeys.where((k) => k != key).toList()
        : <String>[..._selectedKeys, key];
    setState(() => _localSelectedKeys = next);
    widget.onSelectedRowKeysChange?.call(next);
  }

  void _handleToggleExpandRow(String key) {
    if (widget.disabled) return;
    final next = _expandedKeys.contains(key)
        ? _expandedKeys.where((k) => k != key).toList()
        : <String>[..._expandedKeys, key];
    setState(() => _localExpandedKeys = next);
    widget.onExpandedRowKeysChange?.call(next);
  }

  Alignment _alignmentFor(MagicDataTableAlign align) {
    return switch (align) {
      MagicDataTableAlign.left => Alignment.centerLeft,
      MagicDataTableAlign.center => Alignment.center,
      MagicDataTableAlign.right => Alignment.centerRight,
    };
  }

  TextAlign _textAlignFor(MagicDataTableAlign align) {
    return switch (align) {
      MagicDataTableAlign.left => TextAlign.left,
      MagicDataTableAlign.center => TextAlign.center,
      MagicDataTableAlign.right => TextAlign.right,
    };
  }

  double _fontSizeFor(AtomicSize size) {
    return switch (size) {
      AtomicSize.xs => 12,
      AtomicSize.sm => 13,
      AtomicSize.md => 14,
      AtomicSize.lg => 15,
      AtomicSize.xl => 16,
    };
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cs = theme.colorScheme;
    final intent = MagicTheme.resolveIntent(context, widget.color);
    final fontSize = _fontSizeFor(widget.size);
    final vPad = widget.dense || widget.size == AtomicSize.xs ? 8.0 : 12.0;

    final filtered = _computeFilteredRows();
    final sorted = _computeSortedRows(filtered);
    final effectiveTotal = widget.totalItems ?? sorted.length;
    final visible = _computeVisibleRows(sorted);
    final visibleKeys = <String>[
      for (var i = 0; i < visible.length; i++) _resolveKey(visible[i], i),
    ];
    final selectedSet = _selectedKeys.toSet();
    final expandedSet = _expandedKeys.toSet();
    final allSelected =
        visibleKeys.isNotEmpty && visibleKeys.every(selectedSet.contains);
    final someSelected =
        visibleKeys.any(selectedSet.contains) && !allSelected;

    final showToolbar =
        widget.caption != null ||
        widget.searchable ||
        widget.toolbarActions != null;

    return Semantics(
      label: widget.ariaLabel ?? widget.caption ?? 'Data table',
      enabled: !widget.disabled,
      child: Opacity(
        opacity: widget.disabled ? 0.65 : 1.0,
        child: Container(
          key: widget.testId != null ? ValueKey<String>(widget.testId!) : null,
          decoration: BoxDecoration(
            color: cs.surface,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(color: cs.outlineVariant),
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              if (showToolbar)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 10,
                  ),
                  decoration: BoxDecoration(
                    border: Border(
                      bottom: BorderSide(color: cs.outlineVariant),
                    ),
                  ),
                  child: Wrap(
                    alignment: WrapAlignment.spaceBetween,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    spacing: 12,
                    runSpacing: 8,
                    children: <Widget>[
                      if (widget.caption != null)
                        Text(
                          widget.caption!,
                          style: theme.textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w600,
                            color: cs.onSurface,
                          ),
                        ),
                      if (widget.searchable)
                        ConstrainedBox(
                          constraints: const BoxConstraints(maxWidth: 300),
                          child: MagicSearchBar(
                            label: '',
                            ariaLabel: widget.searchPlaceholder,
                            placeholder: widget.searchPlaceholder,
                            query: _activeQuery,
                            submitLabel: 'Filter',
                            size: AtomicSize.sm,
                            disabled: widget.disabled,
                            buttonColor: widget.color,
                            onQueryChanged: _handleSearchChanged,
                          ),
                        ),
                      if (widget.toolbarActions != null) widget.toolbarActions!,
                    ],
                  ),
                ),
              if (widget.loading)
                MagicProgressIndicator(
                  type: ProgressIndicatorType.bar,
                  mode: ProgressIndicatorMode.indeterminate,
                  color: widget.color,
                  size: AtomicSize.sm,
                  ariaLabel: 'Loading table data',
                ),
              LayoutBuilder(
                builder: (context, constraints) {
                  final colMinWidth =
                      (widget.columns.length * 130.0) +
                      (widget.expandable ? 48.0 : 0.0) +
                      (widget.selectable ? 48.0 : 0.0);
                  final tableWidth = math.max(
                    constraints.maxWidth.isFinite ? constraints.maxWidth : 600.0,
                    colMinWidth,
                  );
                  return SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: SizedBox(
                      width: tableWidth,
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: <Widget>[
                          // Header row
                          Container(
                            color: intent.main.withValues(alpha: 0.08),
                            padding: EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: vPad,
                            ),
                            child: Row(
                              children: <Widget>[
                                if (widget.expandable)
                                  const SizedBox(width: 40),
                                if (widget.selectable)
                                  SizedBox(
                                    width: 44,
                                    child: Checkbox(
                                      tristate: true,
                                      value: allSelected
                                          ? true
                                          : (someSelected ? null : false),
                                      onChanged:
                                          widget.disabled || visibleKeys.isEmpty
                                          ? null
                                          : (_) => _handleToggleSelectAll(
                                              visibleKeys,
                                              allSelected,
                                            ),
                                    ),
                                  ),
                                for (final col in widget.columns)
                                  Expanded(
                                    child: Align(
                                      alignment: _alignmentFor(col.align),
                                      child: col.sortable
                                          ? InkWell(
                                              onTap: widget.disabled
                                                  ? null
                                                  : () => _handleSort(col.id),
                                              borderRadius:
                                                  BorderRadius.circular(4),
                                              child: Padding(
                                                padding:
                                                    const EdgeInsets.symmetric(
                                                      vertical: 2,
                                                      horizontal: 4,
                                                    ),
                                                child: Row(
                                                  mainAxisSize:
                                                      MainAxisSize.min,
                                                  children: <Widget>[
                                                    Flexible(
                                                      child: Text(
                                                        col.header,
                                                        overflow: TextOverflow
                                                            .ellipsis,
                                                        style: TextStyle(
                                                          fontSize: fontSize,
                                                          fontWeight:
                                                              FontWeight.w600,
                                                          color:
                                                              _activeSortBy ==
                                                                  col.id
                                                              ? intent.main
                                                              : cs.onSurface,
                                                        ),
                                                      ),
                                                    ),
                                                    const SizedBox(width: 4),
                                                    Icon(
                                                      _activeSortBy == col.id
                                                          ? (_activeSortDir ==
                                                                    MagicSortDirection
                                                                        .asc
                                                                ? Icons
                                                                      .arrow_upward
                                                                : Icons
                                                                      .arrow_downward)
                                                          : Icons.unfold_more,
                                                      size: 16,
                                                      color:
                                                          _activeSortBy ==
                                                              col.id
                                                          ? intent.main
                                                          : cs.onSurfaceVariant,
                                                    ),
                                                  ],
                                                ),
                                              ),
                                            )
                                          : Text(
                                              col.header,
                                              textAlign: _textAlignFor(
                                                col.align,
                                              ),
                                              overflow: TextOverflow.ellipsis,
                                              style: TextStyle(
                                                fontSize: fontSize,
                                                fontWeight: FontWeight.w600,
                                                color: cs.onSurface,
                                              ),
                                            ),
                                    ),
                                  ),
                              ],
                            ),
                          ),
                          // Body rows or empty state
                          if (visible.isEmpty)
                            Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 16,
                                vertical: 28,
                              ),
                              child: Text(
                                widget.emptyMessage,
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: fontSize,
                                  color: cs.onSurfaceVariant,
                                ),
                              ),
                            )
                          else
                            for (var i = 0; i < visible.length; i++) ...<Widget>[
                              InkWell(
                                onTap:
                                    widget.disabled || widget.onRowClick == null
                                    ? null
                                    : () => widget.onRowClick!(visible[i], i),
                                child: Container(
                                  decoration: BoxDecoration(
                                    color: selectedSet.contains(visibleKeys[i])
                                        ? intent.main.withValues(alpha: 0.1)
                                        : null,
                                    border: Border(
                                      top: BorderSide(color: cs.outlineVariant),
                                    ),
                                  ),
                                  padding: EdgeInsets.symmetric(
                                    horizontal: 12,
                                    vertical: vPad,
                                  ),
                                  child: Row(
                                    children: <Widget>[
                                      if (widget.expandable)
                                        SizedBox(
                                          width: 40,
                                          child: IconButton(
                                            padding: EdgeInsets.zero,
                                            constraints: const BoxConstraints(
                                              minWidth: 32,
                                              minHeight: 32,
                                            ),
                                            tooltip:
                                                expandedSet.contains(
                                                  visibleKeys[i],
                                                )
                                                ? 'Collapse row'
                                                : 'Expand row',
                                            onPressed: widget.disabled
                                                ? null
                                                : () => _handleToggleExpandRow(
                                                    visibleKeys[i],
                                                  ),
                                            icon: Icon(
                                              expandedSet.contains(
                                                    visibleKeys[i],
                                                  )
                                                  ? Icons.expand_less
                                                  : Icons.expand_more,
                                              size: 20,
                                            ),
                                          ),
                                        ),
                                      if (widget.selectable)
                                        SizedBox(
                                          width: 44,
                                          child: Checkbox(
                                            value: selectedSet.contains(
                                              visibleKeys[i],
                                            ),
                                            onChanged: widget.disabled
                                                ? null
                                                : (_) => _handleToggleSelectRow(
                                                    visibleKeys[i],
                                                  ),
                                          ),
                                        ),
                                      for (final col in widget.columns)
                                        Expanded(
                                          child: Align(
                                            alignment: _alignmentFor(col.align),
                                            child: widget.cellBuilder != null
                                                ? widget.cellBuilder!(
                                                    context,
                                                    visible[i],
                                                    col,
                                                    i,
                                                  )
                                                : Text(
                                                    _readCellValue(
                                                              visible[i],
                                                              col,
                                                            ) !=
                                                            null
                                                        ? '${_readCellValue(visible[i], col)}'
                                                        : '—',
                                                    textAlign: _textAlignFor(
                                                      col.align,
                                                    ),
                                                    overflow:
                                                        TextOverflow.ellipsis,
                                                    style: TextStyle(
                                                      fontSize: fontSize,
                                                      color: cs.onSurface,
                                                    ),
                                                  ),
                                          ),
                                        ),
                                    ],
                                  ),
                                ),
                              ),
                              if (widget.expandable &&
                                  expandedSet.contains(visibleKeys[i]))
                                Container(
                                  width: double.infinity,
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 20,
                                    vertical: 12,
                                  ),
                                  decoration: BoxDecoration(
                                    color: cs.surfaceContainerLow,
                                    border: Border(
                                      top: BorderSide(color: cs.outlineVariant),
                                    ),
                                  ),
                                  child: widget.expandedRowBuilder != null
                                      ? widget.expandedRowBuilder!(
                                          context,
                                          visible[i],
                                          i,
                                        )
                                      : Text(
                                          'Row details for ${visibleKeys[i]}',
                                          style: TextStyle(
                                            fontSize: fontSize,
                                            color: cs.onSurfaceVariant,
                                          ),
                                        ),
                                ),
                            ],
                        ],
                      ),
                    ),
                  );
                },
              ),
              if (widget.paginated)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 8,
                  ),
                  decoration: BoxDecoration(
                    border: Border(top: BorderSide(color: cs.outlineVariant)),
                  ),
                  child: Align(
                    alignment: Alignment.centerRight,
                    child: MagicPagination(
                      page: _activePage,
                      totalItems: effectiveTotal,
                      pageSize: widget.pageSize,
                      showTotalCount: true,
                      color: widget.color,
                      size: widget.size == AtomicSize.xl
                          ? AtomicSize.lg
                          : widget.size,
                      disabled: widget.disabled,
                      onPageChange: _handlePageChanged,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
