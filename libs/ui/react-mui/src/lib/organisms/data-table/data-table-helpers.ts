import type {
  MagicDataTableColumn,
  MagicSortDirection,
} from '@mono-magic/atomic-design-interfaces';

/**
 * Extracts a stable string key for a table row.
 */
export function resolveDataTableRowKey<T>(
  row: T,
  index: number,
  rowKey?: (row: T, index: number) => string,
): string {
  if (rowKey) {
    return rowKey(row, index);
  }
  if (row && typeof row === 'object' && 'id' in row) {
    const rawId = (row as Record<string, unknown>)['id'];
    if (rawId !== undefined && rawId !== null) {
      return String(rawId);
    }
  }
  return String(index);
}

/**
 * Reads a raw cell value from a row using the column's `accessorKey` or `id`.
 */
export function readDataTableCellValue<T>(
  row: T,
  column: MagicDataTableColumn<T>,
): unknown {
  if (!row || typeof row !== 'object') {
    return undefined;
  }
  const record = row as Record<string, unknown>;
  const key = column.accessorKey ?? column.id;
  return record[key];
}

/**
 * Filters rows by matching a case-insensitive query across all visible columns.
 */
export function filterDataTableRows<T>(
  rows: readonly T[],
  columns: readonly MagicDataTableColumn<T>[],
  query: string,
): readonly T[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return rows;
  }
  return rows.filter((row) =>
    columns.some((col) => {
      const value = readDataTableCellValue(row, col);
      return value !== undefined &&
        value !== null &&
        String(value).toLowerCase().includes(normalized);
    }),
  );
}

/**
 * Returns a sorted shallow copy of rows for the active column and direction.
 */
export function sortDataTableRows<T>(
  rows: readonly T[],
  columns: readonly MagicDataTableColumn<T>[],
  sortBy: string | undefined,
  direction: MagicSortDirection,
): readonly T[] {
  if (!sortBy) {
    return rows;
  }
  const activeColumn = columns.find((col) => col.id === sortBy);
  if (!activeColumn) {
    return rows;
  }
  const factor = direction === 'desc' ? -1 : 1;
  return [...rows].sort((leftRow, rightRow) => {
    const leftVal = readDataTableCellValue(leftRow, activeColumn);
    const rightVal = readDataTableCellValue(rightRow, activeColumn);
    if (leftVal === rightVal) {
      return 0;
    }
    if (leftVal === undefined || leftVal === null) {
      return 1;
    }
    if (rightVal === undefined || rightVal === null) {
      return -1;
    }
    if (typeof leftVal === 'number' && typeof rightVal === 'number') {
      return (leftVal - rightVal) * factor;
    }
    return String(leftVal).localeCompare(String(rightVal)) * factor;
  });
}

/**
 * Slices rows for 1-indexed pagination when client-side slicing applies.
 */
export function paginateDataTableRows<T>(
  rows: readonly T[],
  page: number,
  pageSize: number,
  totalItems?: number,
): readonly T[] {
  const safeSize = Math.max(1, pageSize);
  // If server-side totalItems exceeds the provided slice length, rows are already paged.
  if (totalItems !== undefined && totalItems > rows.length && rows.length <= safeSize) {
    return rows;
  }
  const startIndex = Math.max(0, (Math.max(1, page) - 1) * safeSize);
  return rows.slice(startIndex, startIndex + safeSize);
}
