import { Fragment, useMemo, type ReactNode, type Ref } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Checkbox, DataTable, Text } from 'react-native-paper';
import type {
  DataTableOrganismProps,
  MagicDataTableColumn,
  MagicSortDirection,
} from '@mono-magic/atomic-design-interfaces';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { MagicIcon } from '../../core/icon';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicPagination } from '../../molecules/pagination/pagination';
import { MagicSearchBar } from '../../molecules/search-bar/search-bar';
import { useMagicPaperColors } from '../../theme/paper-theme';

/** React Native Paper v5 props for {@link MagicDataTable}. */
export interface MagicDataTableProps<T = Record<string, unknown>>
  extends DataTableOrganismProps<T> {
  /** Optional custom cell renderer invoked per row and column. */
  renderCell?: (row: T, column: MagicDataTableColumn<T>, index: number) => ReactNode;
  /** Optional expandable detail panel renderer shown beneath an expanded row. */
  renderExpandedRow?: (row: T, index: number) => ReactNode;
  /** Optional trailing toolbar actions slot. */
  toolbarActions?: ReactNode;
  /** Optional style override applied to the outer container `View`. */
  style?: StyleProp<ViewStyle>;
  /** React 19 ref forwarded to the outer container `View`. */
  ref?: Ref<View>;
}

function resolveRowKey<T>(
  row: T,
  index: number,
  rowKey?: (row: T, index: number) => string,
): string {
  if (rowKey) return rowKey(row, index);
  if (row && typeof row === 'object' && 'id' in row) {
    const id = (row as Record<string, unknown>)['id'];
    if (id !== undefined && id !== null) return String(id);
  }
  return String(index);
}

function readCell<T>(row: T, col: MagicDataTableColumn<T>): unknown {
  if (!row || typeof row !== 'object') return undefined;
  return (row as Record<string, unknown>)[col.accessorKey ?? col.id];
}

const styles = StyleSheet.create({
  shell: {
    width: '100%',
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  caption: {
    fontWeight: '700',
    fontSize: 16,
  },
  toolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    flexShrink: 1,
  },
  searchBox: {
    minWidth: 220,
    maxWidth: 320,
  },
  scrollContent: {
    minWidth: '100%',
  },
  iconCell: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 48,
    minWidth: 48,
    maxWidth: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dataCell: {
    paddingHorizontal: 10,
  },
  numericCell: {
    paddingHorizontal: 10,
    paddingRight: 18,
  },
  sortHeaderInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expandBtn: {
    padding: 4,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailPanel: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  emptyBox: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  footer: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    alignItems: 'flex-end',
  },
});

/**
 * React Native Paper v5 implementation of `MagicDataTable` (Organism).
 *
 * Composes `DataTable` (`Header`, `Title`, `Row`, `Cell`, `Pagination`) with
 * `MagicSearchBar`, `MagicProgressIndicator`, selection checkboxes, and
 * expandable row drill-down panels.
 */
export function MagicDataTable<T = Record<string, unknown>>({
  id,
  testId,
  ariaLabel,
  columns,
  rows,
  rowKey,
  sortBy,
  sortDirection,
  onSortChange,
  searchable = false,
  searchQuery,
  searchPlaceholder = 'Filter rows...',
  onSearchChange,
  paginated = false,
  page,
  pageSize = 10,
  totalItems,
  onPageChange,
  selectable = false,
  selectedRowKeys,
  onSelectedRowKeysChange,
  expandable = false,
  expandedRowKeys,
  onExpandedRowKeysChange,
  loading = false,
  emptyMessage = 'No matching records found.',
  dense = false,
  disabled = false,
  color = 'primary',
  size = 'md',
  caption,
  onRowClick,
  renderCell,
  renderExpandedRow,
  toolbarActions,
  style,
  ref,
}: MagicDataTableProps<T>) {
  const { colors } = useMagicPaperColors();

  const [activeSortBy, setActiveSortBy] = useControllableState<string | undefined>({
    value: sortBy,
    defaultValue: undefined,
  });
  const [activeSortDir, setActiveSortDir] = useControllableState<MagicSortDirection>({
    value: sortDirection,
    defaultValue: 'asc',
  });
  const [activeQuery, setActiveQuery] = useControllableState<string>({
    value: searchQuery,
    defaultValue: '',
    onChange: onSearchChange,
  });
  const [activePage, setActivePage] = useControllableState<number>({
    value: page,
    defaultValue: 1,
    onChange: onPageChange,
  });
  const [selectedKeys, setSelectedKeys] = useControllableState<readonly string[]>({
    value: selectedRowKeys,
    defaultValue: [],
    onChange: (next) => onSelectedRowKeysChange?.([...next]),
  });
  const [expandedKeys, setExpandedKeys] = useControllableState<readonly string[]>({
    value: expandedRowKeys,
    defaultValue: [],
    onChange: (next) => onExpandedRowKeysChange?.([...next]),
  });

  const filteredRows = useMemo(() => {
    if (!searchable) return rows;
    const q = activeQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((col) => {
        const val = readCell(row, col);
        return val !== undefined && val !== null && String(val).toLowerCase().includes(q);
      }),
    );
  }, [searchable, rows, columns, activeQuery]);

  const sortedRows = useMemo(() => {
    if (!activeSortBy) return filteredRows;
    const col = columns.find((c) => c.id === activeSortBy);
    if (!col) return filteredRows;
    const factor = activeSortDir === 'desc' ? -1 : 1;
    return [...filteredRows].sort((a, b) => {
      const av = readCell(a, col);
      const bv = readCell(b, col);
      if (av === bv) return 0;
      if (av === undefined || av === null) return 1;
      if (bv === undefined || bv === null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * factor;
      }
      return String(av).localeCompare(String(bv)) * factor;
    });
  }, [filteredRows, columns, activeSortBy, activeSortDir]);

  const effectiveTotal = totalItems ?? sortedRows.length;
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / safePageSize));
  const zeroBasedPage = Math.min(Math.max(0, activePage - 1), totalPages - 1);

  const visibleRows = useMemo(() => {
    if (!paginated) return sortedRows;
    if (totalItems !== undefined && totalItems > sortedRows.length && sortedRows.length <= safePageSize) {
      return sortedRows;
    }
    const start = zeroBasedPage * safePageSize;
    return sortedRows.slice(start, start + safePageSize);
  }, [paginated, sortedRows, totalItems, zeroBasedPage, safePageSize]);

  const visibleKeys = visibleRows.map((r, i) => resolveRowKey(r, i, rowKey));
  const selectedSet = new Set(selectedKeys);
  const expandedSet = new Set(expandedKeys);
  const allVisibleSelected =
    visibleKeys.length > 0 && visibleKeys.every((k) => selectedSet.has(k));

  const handleSort = (columnId: string) => {
    if (disabled) return;
    const nextDir: MagicSortDirection =
      activeSortBy === columnId && activeSortDir === 'asc' ? 'desc' : 'asc';
    setActiveSortBy(columnId);
    setActiveSortDir(nextDir);
    onSortChange?.(columnId, nextDir);
  };

  const handleToggleSelectAll = () => {
    if (disabled) return;
    if (allVisibleSelected) {
      setSelectedKeys(selectedKeys.filter((k) => !visibleKeys.includes(k)));
    } else {
      setSelectedKeys(Array.from(new Set([...selectedKeys, ...visibleKeys])));
    }
  };

  const handleToggleSelect = (key: string) => {
    if (disabled) return;
    const next = selectedSet.has(key)
      ? selectedKeys.filter((k) => k !== key)
      : [...selectedKeys, key];
    setSelectedKeys(next);
  };

  const handleToggleExpand = (key: string) => {
    if (disabled) return;
    const next = expandedSet.has(key)
      ? expandedKeys.filter((k) => k !== key)
      : [...expandedKeys, key];
    setExpandedKeys(next);
  };

  const showToolbar = Boolean(caption || searchable || toolbarActions);

  return (
    <View
      ref={ref}
      id={id}
      testID={testId}
      accessibilityLabel={ariaLabel ?? caption ?? 'Data table'}
      accessibilityState={{ disabled, busy: loading }}
      style={[
        styles.shell,
        {
          backgroundColor: colors.surface,
          borderColor: colors.outlineVariant,
          opacity: disabled ? 0.65 : 1,
        },
        style,
      ]}
    >
      {showToolbar && (
        <View style={[styles.toolbar, { borderBottomColor: colors.outlineVariant }]}>
          {caption ? (
            <Text style={[styles.caption, { color: colors.onSurface }]}>{caption}</Text>
          ) : (
            <View />
          )}
          <View style={styles.toolbarRight}>
            {searchable && (
              <View style={styles.searchBox}>
                <MagicSearchBar
                  label=""
                  ariaLabel={searchPlaceholder}
                  placeholder={searchPlaceholder}
                  query={activeQuery}
                  onQueryChange={(nextQuery) => {
                    setActiveQuery(nextQuery);
                    setActivePage(1);
                  }}
                  submitLabel="Filter"
                  size="sm"
                  disabled={disabled}
                  buttonColor={color}
                />
              </View>
            )}
            {toolbarActions}
          </View>
        </View>
      )}

      {loading && (
        <MagicProgressIndicator
          type="bar"
          mode="indeterminate"
          color={color}
          size="sm"
          ariaLabel="Loading table data"
        />
      )}

      <ScrollView horizontal contentContainerStyle={styles.scrollContent}>
        <DataTable style={{ width: '100%' }}>
          <DataTable.Header
            style={{
              backgroundColor: colors.surfaceVariant,
              minHeight: dense || size === 'xs' || size === 'sm' ? 38 : 48,
            }}
          >
            {expandable && <DataTable.Title style={styles.iconCell}>{' '}</DataTable.Title>}
            {selectable && (
              <DataTable.Title style={styles.iconCell}>
                <Checkbox
                  status={allVisibleSelected ? 'checked' : 'unchecked'}
                  disabled={disabled || visibleKeys.length === 0}
                  onPress={handleToggleSelectAll}
                />
              </DataTable.Title>
            )}
            {columns.map((col) => {
              const isSorted = activeSortBy === col.id;
              return (
                <DataTable.Title
                  key={col.id}
                  numeric={col.align === 'right'}
                  style={col.align === 'right' ? styles.numericCell : styles.dataCell}
                  onPress={col.sortable && !disabled ? () => handleSort(col.id) : undefined}
                >
                  <View style={styles.sortHeaderInner}>
                    <Text
                      style={{
                        fontWeight: '600',
                        fontSize: 13,
                        color: isSorted ? colors.primary : colors.onSurface,
                      }}
                    >
                      {col.header}
                    </Text>
                    {col.sortable && (
                      <MagicIcon
                        icon={
                          isSorted
                            ? activeSortDir === 'asc'
                              ? 'arrow_upward'
                              : 'arrow_downward'
                            : 'unfold_more'
                        }
                        size={14}
                        color={isSorted ? colors.primary : colors.onSurfaceVariant}
                      />
                    )}
                  </View>
                </DataTable.Title>
              );
            })}
          </DataTable.Header>

          {visibleRows.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={{ color: colors.onSurfaceVariant }}>{emptyMessage}</Text>
            </View>
          ) : (
            visibleRows.map((row, idx) => {
              const key = visibleKeys[idx];
              const isSelected = selectedSet.has(key);
              const isExpanded = expandedSet.has(key);
              return (
                <Fragment key={key}>
                  <DataTable.Row
                    onPress={
                      onRowClick && !disabled ? () => onRowClick(row, idx) : undefined
                    }
                    style={{
                      minHeight: dense || size === 'xs' || size === 'sm' ? 38 : 48,
                      backgroundColor: isSelected
                        ? colors.secondaryContainer
                        : undefined,
                    }}
                  >
                    {expandable && (
                      <DataTable.Cell style={styles.iconCell}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={isExpanded ? 'Collapse row' : 'Expand row'}
                          disabled={disabled}
                          onPress={() => handleToggleExpand(key)}
                          style={styles.expandBtn}
                        >
                          <MagicIcon
                            icon={isExpanded ? 'expand_less' : 'expand_more'}
                            size={18}
                            color={colors.onSurface}
                          />
                        </Pressable>
                      </DataTable.Cell>
                    )}
                    {selectable && (
                      <DataTable.Cell style={styles.iconCell}>
                        <Checkbox
                          status={isSelected ? 'checked' : 'unchecked'}
                          disabled={disabled}
                          onPress={() => handleToggleSelect(key)}
                        />
                      </DataTable.Cell>
                    )}
                    {columns.map((col) => {
                      const raw = readCell(row, col);
                      const cellNode = renderCell
                        ? renderCell(row, col, idx)
                        : raw !== undefined && raw !== null
                          ? String(raw)
                          : '—';
                      return (
                        <DataTable.Cell
                          key={col.id}
                          numeric={col.align === 'right'}
                          style={col.align === 'right' ? styles.numericCell : styles.dataCell}
                        >
                          {cellNode}
                        </DataTable.Cell>
                      );
                    })}
                  </DataTable.Row>

                  {expandable && isExpanded && (
                    <View
                      style={[
                        styles.detailPanel,
                        {
                          backgroundColor: colors.surfaceVariant,
                          borderBottomColor: colors.outlineVariant,
                        },
                      ]}
                    >
                      {renderExpandedRow ? (
                        renderExpandedRow(row, idx)
                      ) : (
                        <Text style={{ color: colors.onSurfaceVariant }}>
                          Row details for {key}
                        </Text>
                      )}
                    </View>
                  )}
                </Fragment>
              );
            })
          )}
        </DataTable>
      </ScrollView>

      {paginated && (
        <View style={[styles.footer, { borderTopColor: colors.outlineVariant }]}>
          <MagicPagination
            page={activePage}
            totalItems={effectiveTotal}
            pageSize={safePageSize}
            showTotalCount
            color={color}
            size={size === 'xl' ? 'lg' : size}
            disabled={disabled}
            onPageChange={(nextPage) => setActivePage(nextPage)}
          />
        </View>
      )}
    </View>
  );
}
