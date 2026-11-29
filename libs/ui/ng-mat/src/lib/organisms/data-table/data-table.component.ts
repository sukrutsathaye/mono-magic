import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
  type TemplateRef,
} from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatIcon } from '@angular/material/icon';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatNoDataRow,
  MatRow,
  MatRowDef,
  MatTable,
} from '@angular/material/table';
import type {
  AtomicSize,
  ColorIntent,
  DataTableOrganismProps,
  MagicDataTableColumn,
  MagicSortDirection,
} from '@mono-magic/atomic-design-interfaces';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicPaginationComponent } from '../../molecules/pagination/pagination.component';
import { MagicSearchBarComponent } from '../../molecules/search-bar/search-bar.component';

export type { MagicDataTableColumn, MagicSortDirection };

/** Event payload emitted when sorting changes in `MagicDataTableComponent`. */
export interface MagicDataTableSortEvent {
  readonly columnId: string;
  readonly direction: MagicSortDirection;
}

/** Event payload emitted when a row is clicked in `MagicDataTableComponent`. */
export interface MagicDataTableRowClickEvent<T = Record<string, unknown>> {
  readonly row: T;
  readonly index: number;
}

type DataTableSignalInputs<T> = Omit<
  DataTableOrganismProps<T>,
  | 'onSortChange'
  | 'onSearchChange'
  | 'onPageChange'
  | 'onSelectedRowKeysChange'
  | 'onExpandedRowKeysChange'
  | 'onRowClick'
>;

/**
 * Angular 22 Material 3 standalone implementation of `MagicDataTableComponent` (Organism).
 *
 * Composes Angular Material `MatTable` (`multiTemplateDataRows`), `MatCheckbox`,
 * `MagicSearchBarComponent`, `MagicPaginationComponent`, and `MagicProgressIndicatorComponent`.
 */
@Component({
  selector: 'magic-data-table',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    MatTable,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderCellDef,
    MatCell,
    MatCellDef,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
    MatNoDataRow,
    MatCheckbox,
    MatIcon,
    MatIconButton,
    MagicProgressIndicatorComponent,
    MagicSearchBarComponent,
    MagicPaginationComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.scss',
})
export class MagicDataTableComponent<T = Record<string, unknown>>
  implements SignalProps<DataTableSignalInputs<T>>
{
  readonly id = input<string>();
  readonly testId = input<string>();
  readonly ariaLabel = input<string>();
  readonly columns = input<readonly MagicDataTableColumn<T>[]>([]);
  readonly rows = input<readonly T[]>([]);
  readonly rowKey = input<((row: T, index: number) => string) | undefined>(undefined);
  readonly sortBy = model<string | undefined>(undefined);
  readonly sortDirection = model<MagicSortDirection>('asc');
  readonly searchable = input<boolean>(false);
  readonly searchQuery = model<string>('');
  readonly searchPlaceholder = input<string>('Filter rows...');
  readonly paginated = input<boolean>(false);
  readonly page = model<number>(1);
  readonly pageSize = input<number>(10);
  readonly totalItems = input<number | undefined>(undefined);
  readonly selectable = input<boolean>(false);
  readonly selectedRowKeys = model<readonly string[]>([]);
  readonly expandable = input<boolean>(false);
  readonly expandedRowKeys = model<readonly string[]>([]);
  readonly loading = input<boolean>(false);
  readonly emptyMessage = input<string>('No matching records found.');
  readonly dense = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly color = input<ColorIntent>('primary');
  readonly size = input<AtomicSize>('md');
  readonly caption = input<string>();

  /** Optional custom cell template receiving `{ $implicit: row, column, index }`. */
  readonly cellTemplate = input<TemplateRef<unknown> | null>(null);
  /** Optional expandable row template receiving `{ $implicit: row, index }`. */
  readonly expandedRowTemplate = input<TemplateRef<unknown> | null>(null);
  /** Optional trailing toolbar actions template. */
  readonly toolbarActionsTemplate = input<TemplateRef<unknown> | null>(null);

  readonly sortChange = output<MagicDataTableSortEvent>();
  readonly searchChange = output<string>();
  readonly rowClick = output<MagicDataTableRowClickEvent<T>>();

  private readonly localExpanded = signal<readonly string[] | null>(null);

  protected readonly activeSortBy = computed(() => this.sortBy());
  protected readonly activeSortDir = computed(() => this.sortDirection());
  protected readonly activeQuery = computed(() => this.searchQuery());
  protected readonly activePage = computed(() => this.page());

  protected readonly displayedColumns = computed(() => {
    const ids: string[] = [];
    if (this.expandable()) ids.push('__expand');
    if (this.selectable()) ids.push('__select');
    for (const col of this.columns()) {
      ids.push(col.id);
    }
    return ids;
  });

  protected readonly filteredRows = computed(() => {
    const list = this.rows();
    if (!this.searchable()) return list;
    const q = this.activeQuery().trim().toLowerCase();
    if (!q) return list;
    const cols = this.columns();
    return list.filter((row) =>
      cols.some((col) => {
        const val = this.readCellValue(row, col);
        return val !== undefined && val !== null && String(val).toLowerCase().includes(q);
      }),
    );
  });

  protected readonly sortedRows = computed(() => {
    const list = this.filteredRows();
    const key = this.activeSortBy();
    if (!key) return list;
    const col = this.columns().find((c) => c.id === key);
    if (!col) return list;
    const factor = this.activeSortDir() === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      const av = this.readCellValue(a, col);
      const bv = this.readCellValue(b, col);
      if (av === bv) return 0;
      if (av === undefined || av === null) return 1;
      if (bv === undefined || bv === null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * factor;
      }
      return String(av).localeCompare(String(bv)) * factor;
    });
  });

  protected readonly effectiveTotal = computed(
    () => this.totalItems() ?? this.sortedRows().length,
  );

  protected readonly visibleRows = computed(() => {
    const list = this.sortedRows();
    if (!this.paginated()) return list;
    const size = Math.max(1, this.pageSize());
    const total = this.totalItems();
    if (total !== undefined && total > list.length && list.length <= size) {
      return list;
    }
    const start = Math.max(0, (Math.max(1, this.activePage()) - 1) * size);
    return list.slice(start, start + size);
  });

  protected readonly allVisibleSelected = computed(() => {
    const rows = this.visibleRows();
    if (rows.length === 0) return false;
    const selected = new Set(this.selectedRowKeys());
    return rows.every((r, idx) => selected.has(this.getRowKey(r, idx)));
  });

  protected readonly someVisibleSelected = computed(() => {
    const rows = this.visibleRows();
    const selected = new Set(this.selectedRowKeys());
    return rows.some((r, idx) => selected.has(this.getRowKey(r, idx))) && !this.allVisibleSelected();
  });

  protected readonly hostClasses = computed(() =>
    [
      'magic-data-table',
      `magic-size-${this.size()}`,
      `magic-color-${this.color()}`,
      this.dense() ? 'magic-dt--dense' : '',
      this.disabled() ? 'magic-dt--disabled' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected getRowKey(row: T, index: number): string {
    const extractor = this.rowKey();
    if (extractor) return extractor(row, index);
    if (row && typeof row === 'object' && 'id' in row) {
      const id = (row as Record<string, unknown>)['id'];
      if (id !== undefined && id !== null) return String(id);
    }
    return String(index);
  }

  protected readCellValue(row: T, col: MagicDataTableColumn<T>): unknown {
    if (!row || typeof row !== 'object') return undefined;
    const record = row as Record<string, unknown>;
    return record[col.accessorKey ?? col.id];
  }

  protected formatCell(row: T, col: MagicDataTableColumn<T>): string {
    const val = this.readCellValue(row, col);
    return val !== undefined && val !== null ? String(val) : '—';
  }

  protected getAriaSort(columnId: string): 'ascending' | 'descending' | 'none' {
    if (this.activeSortBy() !== columnId) return 'none';
    return this.activeSortDir() === 'asc' ? 'ascending' : 'descending';
  }

  protected isRowSelected(row: T, index: number): boolean {
    return this.selectedRowKeys().includes(this.getRowKey(row, index));
  }

  protected isRowExpanded(row: T, index: number): boolean {
    const list = this.localExpanded() ?? this.expandedRowKeys();
    return list.includes(this.getRowKey(row, index));
  }

  protected toggleSort(columnId: string): void {
    if (this.disabled()) return;
    const nextDir: MagicSortDirection =
      this.activeSortBy() === columnId && this.activeSortDir() === 'asc'
        ? 'desc'
        : 'asc';
    this.sortBy.set(columnId);
    this.sortDirection.set(nextDir);
    this.sortChange.emit({ columnId, direction: nextDir });
  }

  protected onSearchInput(query: string): void {
    this.searchQuery.set(query);
    this.page.set(1);
    this.searchChange.emit(query);
  }

  protected onPageUpdated(nextPage: number): void {
    this.page.set(nextPage);
  }

  protected toggleSelectAll(): void {
    if (this.disabled()) return;
    const keys = this.visibleRows().map((r, idx) => this.getRowKey(r, idx));
    const current = this.selectedRowKeys();
    const next = this.allVisibleSelected()
      ? current.filter((k) => !keys.includes(k))
      : Array.from(new Set([...current, ...keys]));
    this.selectedRowKeys.set(next);
  }

  protected toggleSelectRow(row: T, index: number): void {
    if (this.disabled()) return;
    const key = this.getRowKey(row, index);
    const current = this.selectedRowKeys();
    const next = current.includes(key)
      ? current.filter((k) => k !== key)
      : [...current, key];
    this.selectedRowKeys.set(next);
  }

  protected toggleExpand(row: T, index: number, event: Event): void {
    event.stopPropagation();
    if (this.disabled()) return;
    const key = this.getRowKey(row, index);
    const current = this.localExpanded() ?? this.expandedRowKeys();
    const next = current.includes(key)
      ? current.filter((k) => k !== key)
      : [...current, key];
    this.localExpanded.set(next);
    this.expandedRowKeys.set(next);
  }

  protected onRowActivated(row: T, index: number): void {
    if (this.disabled()) return;
    this.rowClick.emit({ row, index });
  }
}
