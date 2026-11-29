import { Fragment, useMemo, type ReactNode, type Ref } from 'react';
import {
  Box,
  Checkbox,
  Collapse,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material';
import { alpha, useTheme, type SxProps, type Theme } from '@mui/material/styles';
import type {
  AtomicSize,
  DataTableOrganismProps,
  MagicDataTableColumn,
  MagicSortDirection,
} from '@mono-magic/atomic-design-interfaces';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { MagicIcon } from '../../core/icon';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicPagination } from '../../molecules/pagination/pagination';
import { MagicSearchBar } from '../../molecules/search-bar/search-bar';
import { resolveMagicIntentColors } from '../../theme/mui-theme';
import {
  filterDataTableRows,
  paginateDataTableRows,
  readDataTableCellValue,
  resolveDataTableRowKey,
  sortDataTableRows,
} from './data-table-helpers';

/** React 19 / MUI v9 props for {@link MagicDataTable}. */
export interface MagicDataTableProps<T = Record<string, unknown>>
  extends DataTableOrganismProps<T> {
  /** Optional custom cell renderer invoked per row and column. */
  renderCell?: (row: T, column: MagicDataTableColumn<T>, index: number) => ReactNode;
  /** Optional expandable detail panel renderer shown beneath an expanded row. */
  renderExpandedRow?: (row: T, index: number) => ReactNode;
  /** Optional custom toolbar actions slot placed beside the search input. */
  toolbarActions?: ReactNode;
  /** Optional MUI `sx` overrides applied to the root `Paper` container. */
  sx?: SxProps<Theme>;
  /** Optional CSS class name applied to the root container. */
  className?: string;
  /** React 19 ref forwarded directly to the outer `Paper` element. */
  ref?: Ref<HTMLDivElement>;
}

const FONT_SIZE_BY_ATOMIC_SIZE: Record<AtomicSize, number> = {
  xs: 12,
  sm: 13,
  md: 14,
  lg: 15,
  xl: 16,
};

/**
 * Material 3 React 19 data table organism composing MUI `Table` primitives
 * with `MagicSearchBar`, `MagicPagination`, and `MagicProgressIndicator`.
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
  sx,
  className,
  ref,
}: MagicDataTableProps<T>) {
  const theme = useTheme();
  const intent = resolveMagicIntentColors(theme, color);
  const cellFontSize = FONT_SIZE_BY_ATOMIC_SIZE[size];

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

  const filteredRows = useMemo(
    () => (searchable ? filterDataTableRows(rows, columns, activeQuery) : rows),
    [searchable, rows, columns, activeQuery],
  );
  const sortedRows = useMemo(
    () => sortDataTableRows(filteredRows, columns, activeSortBy, activeSortDir),
    [filteredRows, columns, activeSortBy, activeSortDir],
  );
  const effectiveTotal = totalItems ?? sortedRows.length;
  const visibleRows = useMemo(
    () =>
      paginated
        ? paginateDataTableRows(sortedRows, activePage, pageSize, totalItems)
        : sortedRows,
    [paginated, sortedRows, activePage, pageSize, totalItems],
  );

  const visibleKeyList = visibleRows.map((row, idx) =>
    resolveDataTableRowKey(row, idx, rowKey),
  );
  const selectedSet = new Set(selectedKeys);
  const expandedSet = new Set(expandedKeys);
  const allVisibleSelected =
    visibleKeyList.length > 0 && visibleKeyList.every((k) => selectedSet.has(k));
  const someVisibleSelected =
    visibleKeyList.some((k) => selectedSet.has(k)) && !allVisibleSelected;

  const totalColSpan =
    columns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0);

  const handleSortToggle = (columnId: string) => {
    if (disabled) return;
    const nextDir: MagicSortDirection =
      activeSortBy === columnId && activeSortDir === 'asc' ? 'desc' : 'asc';
    setActiveSortBy(columnId);
    setActiveSortDir(nextDir);
    onSortChange?.(columnId, nextDir);
  };

  const handleSelectAll = () => {
    if (disabled) return;
    if (allVisibleSelected) {
      setSelectedKeys(selectedKeys.filter((k) => !visibleKeyList.includes(k)));
    } else {
      const merged = new Set([...selectedKeys, ...visibleKeyList]);
      setSelectedKeys([...merged]);
    }
  };

  const handleToggleSelectRow = (key: string) => {
    if (disabled) return;
    const next = selectedSet.has(key)
      ? selectedKeys.filter((k) => k !== key)
      : [...selectedKeys, key];
    setSelectedKeys(next);
  };

  const handleToggleExpandRow = (key: string) => {
    if (disabled) return;
    const next = expandedSet.has(key)
      ? expandedKeys.filter((k) => k !== key)
      : [...expandedKeys, key];
    setExpandedKeys(next);
  };

  const showToolbar = Boolean(caption || searchable || toolbarActions);
  const effectivePadding = dense || size === 'xs' || size === 'sm' ? 'none' : 'normal';

  return (
    <Paper
      ref={ref}
      id={id}
      data-testid={testId}
      className={className}
      variant="outlined"
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: 'background.paper',
        color: 'text.primary',
        opacity: disabled ? 0.65 : 1,
        ...sx,
      }}
    >
      {showToolbar && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: 1,
            borderColor: 'divider',
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
          }}
        >
          {caption ? (
            <Typography
              variant="subtitle1"
              component="h3"
              sx={{ fontWeight: 600 }}
            >
              {caption}
            </Typography>
          ) : (
            <Box />
          )}
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', flexWrap: 'wrap' }}
          >
            {searchable && (
              <Box sx={{ minWidth: { xs: '100%', sm: 260 } }}>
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
              </Box>
            )}
            {toolbarActions}
          </Stack>
        </Stack>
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

      <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
        <Table
          size={dense || size === 'xs' || size === 'sm' ? 'small' : 'medium'}
          aria-label={ariaLabel ?? caption ?? 'Data table'}
        >
          <TableHead>
            <TableRow
              sx={{
                bgcolor: alpha(intent.main, theme.palette.mode === 'dark' ? 0.14 : 0.06),
              }}
            >
              {expandable && (
                <TableCell padding="checkbox" sx={{ width: 44 }} aria-label="Expand row" />
              )}
              {selectable && (
                <TableCell padding="checkbox" sx={{ width: 48 }}>
                  <Checkbox
                    size="small"
                    color="primary"
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected}
                    disabled={disabled || visibleKeyList.length === 0}
                    onChange={handleSelectAll}
                    slotProps={{ input: { 'aria-label': 'Select all visible rows' } }}
                  />
                </TableCell>
              )}
              {columns.map((column) => {
                const isSorted = activeSortBy === column.id;
                return (
                  <TableCell
                    key={column.id}
                    align={column.align ?? 'left'}
                    sortDirection={isSorted ? activeSortDir : false}
                    sx={{
                      width: column.width,
                      fontWeight: 600,
                      fontSize: cellFontSize,
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      px: dense ? 1.25 : 2,
                      py: dense ? 1 : 1.5,
                    }}
                  >
                    {column.sortable ? (
                      <TableSortLabel
                        active={isSorted}
                        direction={isSorted ? activeSortDir : 'asc'}
                        disabled={disabled}
                        onClick={() => handleSortToggle(column.id)}
                        sx={{
                          '&.Mui-active': { color: intent.main },
                          '&.Mui-active .MuiTableSortLabel-icon': {
                            color: intent.main,
                          },
                        }}
                      >
                        {column.header}
                      </TableSortLabel>
                    ) : (
                      column.header
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={Math.max(1, totalColSpan)}
                  align="center"
                  sx={{ py: 4, color: 'text.secondary', fontSize: cellFontSize }}
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map((row, rowIndex) => {
                const key = visibleKeyList[rowIndex];
                const isSelected = selectedSet.has(key);
                const isExpanded = expandedSet.has(key);
                return (
                  <Fragment key={key}>
                    <TableRow
                      hover={Boolean(onRowClick) && !disabled}
                      selected={isSelected}
                      onClick={() => {
                        if (!disabled && onRowClick) {
                          onRowClick(row, rowIndex);
                        }
                      }}
                      sx={{
                        cursor: onRowClick && !disabled ? 'pointer' : 'default',
                        '&.Mui-selected': {
                          bgcolor: alpha(intent.main, 0.1),
                        },
                      }}
                    >
                      {expandable && (
                        <TableCell padding="checkbox">
                          <IconButton
                            size="small"
                            disabled={disabled}
                            aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                            aria-expanded={isExpanded}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleToggleExpandRow(key);
                            }}
                          >
                            <MagicIcon
                              icon={isExpanded ? 'expand_less' : 'expand_more'}
                              size={18}
                            />
                          </IconButton>
                        </TableCell>
                      )}
                      {selectable && (
                        <TableCell
                          padding="checkbox"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <Checkbox
                            size="small"
                            checked={isSelected}
                            disabled={disabled}
                            onChange={() => handleToggleSelectRow(key)}
                            slotProps={{ input: { 'aria-label': `Select row ${key}` } }}
                          />
                        </TableCell>
                      )}
                      {columns.map((column) => {
                        const raw = readDataTableCellValue(row, column);
                        const content = renderCell
                          ? renderCell(row, column, rowIndex)
                          : raw !== undefined && raw !== null
                            ? String(raw)
                            : '—';
                        return (
                          <TableCell
                            key={column.id}
                            align={column.align ?? 'left'}
                            padding={effectivePadding === 'none' ? 'none' : 'normal'}
                            sx={{
                              fontSize: cellFontSize,
                              px: dense ? 1.25 : 2,
                              py: dense ? 0.75 : 1.25,
                            }}
                          >
                            {content}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                    {expandable && (
                      <TableRow>
                        <TableCell
                          colSpan={Math.max(1, totalColSpan)}
                          sx={{ py: 0, borderBottom: isExpanded ? undefined : 0 }}
                        >
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Box
                              sx={{
                                px: 3,
                                py: 1.5,
                                bgcolor: alpha(
                                  theme.palette.text.primary,
                                  theme.palette.mode === 'dark' ? 0.05 : 0.025,
                                ),
                              }}
                            >
                              {renderExpandedRow ? (
                                renderExpandedRow(row, rowIndex)
                              ) : (
                                <Typography variant="body2" color="text.secondary">
                                  Row details for {key}
                                </Typography>
                              )}
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {paginated && (
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderTop: 1,
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <MagicPagination
            page={activePage}
            totalItems={effectiveTotal}
            pageSize={pageSize}
            showTotalCount
            color={color}
            size={size === 'xl' ? 'lg' : size}
            disabled={disabled}
            onPageChange={(nextPage) => setActivePage(nextPage)}
          />
        </Box>
      )}
    </Paper>
  );
}
