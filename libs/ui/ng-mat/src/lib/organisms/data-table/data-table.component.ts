import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  model,
  output,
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
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .magic-dt-shell {
        border: 1px solid var(--mat-sys-outline-variant, #cac4d0);
        border-radius: 8px;
        background: var(--mat-sys-surface, #ffffff);
        color: var(--mat-sys-on-surface, #1c1b1f);
        overflow: hidden;
      }
      :host(.magic-dt--disabled) .magic-dt-shell {
        opacity: 0.65;
      }
      .magic-dt-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 16px;
        border-bottom: 1px solid var(--mat-sys-outline-variant, #cac4d0);
      }
      .magic-dt-caption {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
      }
      .magic-dt-toolbar-right {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
      }
      .magic-dt-search {
        min-width: 240px;
      }
      .magic-dt-scroll {
        width: 100%;
        overflow-x: auto;
      }
      .magic-dt-table {
        width: 100%;
        background: transparent;
      }
      .magic-dt-sort-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: none;
        border: none;
        padding: 0;
        font: inherit;
        font-weight: 600;
        color: inherit;
        cursor: pointer;
      }
      .magic-dt-sort-btn:disabled {
        cursor: default;
      }
      .magic-dt-sort-btn--active {
        color: var(--mat-sys-primary, #1976d2);
      }
      .magic-dt-sort-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
      .magic-dt-align-center {
        text-align: center;
      }
      .magic-dt-align-right {
        text-align: right;
      }
      .magic-dt-row--clickable {
        cursor: pointer;
      }
      .magic-dt-detail-row {
        height: 0;
        min-height: 0;
      }
      .magic-dt-detail-row--hidden {
        display: none;
      }
      .magic-dt-detail-cell {
        padding: 12px 24px !important;
        background: var(--mat-sys-surface-container-low, #f7f2fa);
      }
      .magic-dt-empty {
        padding: 32px 16px;
        text-align: center;
        color: var(--mat-sys-on-surface-variant, #49454f);
      }
      .magic-dt-footer {
        display: flex;
        justify-content: flex-end;
        padding: 10px 16px;
        border-top: 1px solid var(--mat-sys-outline-variant, #cac4d0);
      }
      :host(.magic-dt--dense) .mat-mdc-cell,
      :host(.magic-dt--dense) .mat-mdc-header-cell {
        padding-top: 6px;
        padding-bottom: 6px;
        font-size: 0.8125rem;
      }
    `,
  ],
  template: `
    <div
      class="magic-dt-shell"
      [attr.id]="id() ?? null"
      [attr.data-testid]="testId() ?? null"
      [attr.aria-busy]="loading() || null"
      [attr.aria-disabled]="disabled() || null"
    >
      @if (caption() || searchable() || toolbarActionsTemplate()) {
        <div class="magic-dt-toolbar">
          @if (caption()) {
            <h3 class="magic-dt-caption">{{ caption() }}</h3>
          } @else {
            <span></span>
          }
          <div class="magic-dt-toolbar-right">
            @if (searchable()) {
              <div class="magic-dt-search">
                <magic-search-bar
                  [label]="''"
                  [ariaLabel]="searchPlaceholder()"
                  [placeholder]="searchPlaceholder()"
                  [query]="activeQuery()"
                  submitLabel="Filter"
                  size="sm"
                  [disabled]="disabled()"
                  [buttonColor]="color()"
                  (queryChange)="onSearchInput($event)"
                />
              </div>
            }
            @if (toolbarActionsTemplate(); as actionsTpl) {
              <ng-container [ngTemplateOutlet]="actionsTpl" />
            }
          </div>
        </div>
      }

      @if (loading()) {
        <magic-progress-indicator
          type="bar"
          mode="indeterminate"
          [color]="color()"
          size="sm"
          ariaLabel="Loading table data"
        />
      }

      <div class="magic-dt-scroll">
        <table
          mat-table
          class="magic-dt-table"
          [dataSource]="visibleRows()"
          [multiTemplateDataRows]="expandable()"
          [attr.aria-label]="ariaLabel() || caption() || 'Data table'"
        >
          @if (expandable()) {
            <ng-container matColumnDef="__expand">
              <th mat-header-cell *matHeaderCellDef aria-label="Expand row"></th>
              <td mat-cell *matCellDef="let row; let i = index; let d = dataIndex">
                <button
                  mat-icon-button
                  type="button"
                  [disabled]="disabled()"
                  [attr.aria-label]="isRowExpanded(row, d ?? i) ? 'Collapse row' : 'Expand row'"
                  [attr.aria-expanded]="isRowExpanded(row, d ?? i)"
                  (click)="toggleExpand(row, d ?? i, $event)"
                >
                  <mat-icon>{{ isRowExpanded(row, d ?? i) ? 'expand_less' : 'expand_more' }}</mat-icon>
                </button>
              </td>
            </ng-container>
          }

          @if (selectable()) {
            <ng-container matColumnDef="__select">
              <th mat-header-cell *matHeaderCellDef>
                <mat-checkbox
                  [checked]="allVisibleSelected()"
                  [indeterminate]="someVisibleSelected()"
                  [disabled]="disabled() || visibleRows().length === 0"
                  aria-label="Select all visible rows"
                  (change)="toggleSelectAll()"
                />
              </th>
              <td mat-cell *matCellDef="let row; let i = index; let d = dataIndex" (click)="$event.stopPropagation()">
                <mat-checkbox
                  [checked]="isRowSelected(row, d ?? i)"
                  [disabled]="disabled()"
                  [attr.aria-label]="'Select row ' + getRowKey(row, d ?? i)"
                  (change)="toggleSelectRow(row, d ?? i)"
                />
              </td>
            </ng-container>
          }

          @for (col of columns(); track col.id) {
            <ng-container [matColumnDef]="col.id">
              <th
                mat-header-cell
                *matHeaderCellDef
                [class.magic-dt-align-center]="col.align === 'center'"
                [class.magic-dt-align-right]="col.align === 'right'"
                [attr.aria-sort]="getAriaSort(col.id)"
              >
                @if (col.sortable) {
                  <button
                    type="button"
                    class="magic-dt-sort-btn"
                    [class.magic-dt-sort-btn--active]="activeSortBy() === col.id"
                    [disabled]="disabled()"
                    (click)="toggleSort(col.id)"
                  >
                    <span>{{ col.header }}</span>
                    <mat-icon class="magic-dt-sort-icon" aria-hidden="true">
                      {{
                        activeSortBy() === col.id
                          ? activeSortDir() === 'asc'
                            ? 'arrow_upward'
                            : 'arrow_downward'
                          : 'unfold_more'
                      }}
                    </mat-icon>
                  </button>
                } @else {
                  {{ col.header }}
                }
              </th>
              <td
                mat-cell
                *matCellDef="let row; let i = index; let d = dataIndex"
                [class.magic-dt-align-center]="col.align === 'center'"
                [class.magic-dt-align-right]="col.align === 'right'"
              >
                @if (cellTemplate(); as tpl) {
                  <ng-container
                    [ngTemplateOutlet]="tpl"
                    [ngTemplateOutletContext]="{ $implicit: row, column: col, index: d ?? i }"
                  />
                } @else {
                  {{ formatCell(row, col) }}
                }
              </td>
            </ng-container>
          }

          @if (expandable()) {
            <ng-container matColumnDef="__expandedDetail">
              <td
                mat-cell
                *matCellDef="let row; let i = index; let d = dataIndex"
                [attr.colspan]="displayedColumns().length"
                class="magic-dt-detail-cell"
              >
                @if (isRowExpanded(row, d ?? i)) {
                  @if (expandedRowTemplate(); as detailTpl) {
                    <ng-container
                      [ngTemplateOutlet]="detailTpl"
                      [ngTemplateOutletContext]="{ $implicit: row, index: d ?? i }"
                    />
                  } @else {
                    <span>Row details for {{ getRowKey(row, d ?? i) }}</span>
                  }
                }
              </td>
            </ng-container>
          }

          <tr mat-header-row *matHeaderRowDef="displayedColumns()"></tr>
          <tr
            mat-row
            *matRowDef="let row; let i = index; let d = dataIndex; columns: displayedColumns()"
            class="magic-dt-row"
            [class.magic-dt-row--clickable]="!disabled()"
            (click)="onRowActivated(row, d ?? i)"
          ></tr>

          @if (expandable()) {
            <tr
              mat-row
              *matRowDef="let row; let i = index; let d = dataIndex; columns: ['__expandedDetail']"
              class="magic-dt-detail-row"
              [class.magic-dt-detail-row--hidden]="!isRowExpanded(row, d ?? i)"
            ></tr>
          }

          <tr *matNoDataRow>
            <td class="magic-dt-empty" [attr.colspan]="displayedColumns().length || 1">
              {{ emptyMessage() }}
            </td>
          </tr>
        </table>
      </div>

      @if (paginated()) {
        <div class="magic-dt-footer">
          <magic-pagination
            [page]="activePage()"
            [totalItems]="effectiveTotal()"
            [pageSize]="pageSize()"
            [showTotalCount]="true"
            [color]="color()"
            [size]="size() === 'xl' ? 'lg' : size()"
            [disabled]="disabled()"
            (pageChange)="onPageUpdated($event)"
          />
        </div>
      }
    </div>
  `,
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
  readonly page = input<number>(1);
  readonly pageSize = input<number>(10);
  readonly totalItems = input<number | undefined>(undefined);
  readonly selectable = input<boolean>(false);
  readonly selectedRowKeys = input<readonly string[]>([]);
  readonly expandable = input<boolean>(false);
  readonly expandedRowKeys = input<readonly string[]>([]);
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
  readonly pageChange = output<number>();
  readonly selectedRowKeysChange = output<string[]>();
  readonly expandedRowKeysChange = output<string[]>();
  readonly rowClick = output<MagicDataTableRowClickEvent<T>>();

  private readonly localPage = linkedSignal<number>(() => this.page());
  private readonly localSelectedRowKeys = linkedSignal<readonly string[]>(() =>
    this.selectedRowKeys(),
  );
  private readonly localExpandedRowKeys = linkedSignal<readonly string[]>(() =>
    this.expandedRowKeys(),
  );

  protected readonly activeSortBy = computed(() => this.sortBy());
  protected readonly activeSortDir = computed(() => this.sortDirection());
  protected readonly activeQuery = computed(() => this.searchQuery());
  protected readonly activePage = computed(() => this.localPage());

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
    const selected = new Set(this.localSelectedRowKeys());
    return rows.every((r, idx) => selected.has(this.getRowKey(r, idx)));
  });

  protected readonly someVisibleSelected = computed(() => {
    const rows = this.visibleRows();
    const selected = new Set(this.localSelectedRowKeys());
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
    return this.localSelectedRowKeys().includes(this.getRowKey(row, index));
  }

  protected isRowExpanded(row: T, index: number): boolean {
    return this.localExpandedRowKeys().includes(this.getRowKey(row, index));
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
    this.localPage.set(1);
    this.searchChange.emit(query);
  }

  protected onPageUpdated(nextPage: number): void {
    this.localPage.set(nextPage);
    this.pageChange.emit(nextPage);
  }

  protected toggleSelectAll(): void {
    if (this.disabled()) return;
    const keys = this.visibleRows().map((r, idx) => this.getRowKey(r, idx));
    const current = this.localSelectedRowKeys();
    const next = this.allVisibleSelected()
      ? current.filter((k) => !keys.includes(k))
      : Array.from(new Set([...current, ...keys]));
    this.localSelectedRowKeys.set(next);
    this.selectedRowKeysChange.emit(next);
  }

  protected toggleSelectRow(row: T, index: number): void {
    if (this.disabled()) return;
    const key = this.getRowKey(row, index);
    const current = this.localSelectedRowKeys();
    const next = current.includes(key)
      ? current.filter((k) => k !== key)
      : [...current, key];
    this.localSelectedRowKeys.set(next);
    this.selectedRowKeysChange.emit(next);
  }

  protected toggleExpand(row: T, index: number, event: Event): void {
    event.stopPropagation();
    if (this.disabled()) return;
    const key = this.getRowKey(row, index);
    const current = this.localExpandedRowKeys();
    const next = current.includes(key)
      ? current.filter((k) => k !== key)
      : [...current, key];
    this.localExpandedRowKeys.set(next);
    this.expandedRowKeysChange.emit(next);
  }

  protected onRowActivated(row: T, index: number): void {
    if (this.disabled()) return;
    this.rowClick.emit({ row, index });
  }
}
