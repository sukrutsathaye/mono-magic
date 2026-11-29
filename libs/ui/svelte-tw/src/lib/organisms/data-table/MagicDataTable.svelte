<script lang="ts" generics="T extends Record<string, unknown> = Record<string, unknown>">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    DataTableOrganismProps,
    MagicDataTableColumn,
    MagicSortDirection,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicCheckBox, MagicProgressIndicator } from '../../atoms';
  import MagicPagination from '../../molecules/pagination/MagicPagination.svelte';
  import MagicSearchBar from '../../molecules/search-bar/MagicSearchBar.svelte';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicDataTable` feature-complete data grid organism.
   *
   * Composes `MagicSearchBar`, `MagicPagination`, `MagicCheckBox`, and
   * `MagicProgressIndicator` with Svelte 5 bindable sort, search, pagination,
   * selection, and expansion states plus custom cell and expanded-row snippets.
   */
  export interface MagicDataTableProps<Row extends Record<string, unknown> = Record<string, unknown>>
    extends DataTableOrganismProps<Row>,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color'> {
    /** Alternates subtle zebra-stripe row backgrounds when enabled. */
    striped?: boolean;
    /** Pins the `<thead>` element to the top of scrollable table containers. */
    stickyHeader?: boolean;
    /** Optional Svelte 5 `Snippet<[Row, MagicDataTableColumn<Row>, number]>` for custom cell markup. */
    cellSlot?: Snippet<[Row, MagicDataTableColumn<Row>, number]>;
    /** Optional Svelte 5 `Snippet<[Row, number]>` rendered inside expanded detail rows. */
    expandedRowSlot?: Snippet<[Row, number]>;
  }

  let {
    id,
    testId = 'magic-data-table',
    ariaLabel = 'Data table',
    class: classProp,
    columns = [],
    rows = [],
    rowKey,
    sortBy = $bindable<string | undefined>(undefined),
    sortDirection = $bindable<MagicSortDirection>('asc'),
    onSortChange,
    searchable = false,
    searchQuery = $bindable(''),
    searchPlaceholder = 'Filter rows...',
    onSearchChange,
    paginated = false,
    page = $bindable(1),
    pageSize = 10,
    totalItems,
    onPageChange,
    selectable = false,
    selectedRowKeys = $bindable<readonly string[]>([]),
    onSelectedRowKeysChange,
    expandable = false,
    expandedRowKeys = $bindable<readonly string[]>([]),
    onExpandedRowKeysChange,
    loading = false,
    emptyMessage = 'No records found.',
    dense = false,
    striped = false,
    stickyHeader = false,
    color = 'primary',
    size = 'md',
    cellSlot,
    expandedRowSlot,
    ...restProps
  }: MagicDataTableProps<T> = $props();

  function getKey(row: T, index: number): string {
    if (rowKey) return rowKey(row, index);
    const maybeId = row['id'];
    return typeof maybeId === 'string' || typeof maybeId === 'number'
      ? String(maybeId)
      : String(index);
  }

  const filteredRows = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((col) => {
        const val = col.accessorKey ? row[col.accessorKey] : row[col.id];
        return String(val ?? '').toLowerCase().includes(q);
      }),
    );
  });

  const sortedRows = $derived.by(() => {
    if (!sortBy) return filteredRows;
    const col = columns.find((c) => c.id === sortBy);
    const key = col?.accessorKey ?? sortBy;
    const dir = sortDirection === 'desc' ? -1 : 1;
    return [...filteredRows].sort((a, b) =>
      String(a[key] ?? '').localeCompare(String(b[key] ?? '')) * dir,
    );
  });

  const visibleRows = $derived.by(() => {
    if (!paginated) return sortedRows;
    const start = (page - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  });

  function toggleSort(col: MagicDataTableColumn<T>): void {
    if (!col.sortable) return;
    const nextDir: MagicSortDirection =
      sortBy === col.id && sortDirection === 'asc' ? 'desc' : 'asc';
    sortBy = col.id;
    sortDirection = nextDir;
    onSortChange?.(col.id, nextDir);
  }

  function toggleSelect(key: string, checked: boolean): void {
    const next = checked
      ? [...selectedRowKeys, key]
      : selectedRowKeys.filter((k) => k !== key);
    selectedRowKeys = next;
    onSelectedRowKeysChange?.(next);
  }

  function toggleExpand(key: string): void {
    const isOpen = expandedRowKeys.includes(key);
    const next = isOpen
      ? expandedRowKeys.filter((k) => k !== key)
      : [...expandedRowKeys, key];
    expandedRowKeys = next;
    onExpandedRowKeysChange?.(next);
  }
</script>

<div
  {id}
  data-testid={testId}
  data-size={size}
  class={cn('magic-data-table flex w-full flex-col gap-3', classProp as string | undefined)}
  {...restProps}
>
  {#if searchable}
    <MagicSearchBar
      testId={`${testId}-search`}
      placeholder={searchPlaceholder}
      submitLabel="Filter"
      size="sm"
      bind:query={searchQuery}
      onquerychange={(q) => onSearchChange?.(q)}
      onsearch={(q) => onSearchChange?.(q)}
    />
  {/if}

  {#if loading}
    <MagicProgressIndicator type="bar" mode="indeterminate" size="xs" {color} />
  {/if}

  <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
    <table aria-label={ariaLabel} class="w-full border-collapse text-left text-sm">
      <thead
        class={cn(
          'bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-800/80 dark:text-slate-300',
          stickyHeader && 'sticky top-0 z-10',
        )}
      >
        <tr>
          {#if selectable}
            <th class="w-10 px-3 py-2.5"></th>
          {/if}
          {#if expandable}
            <th class="w-10 px-2 py-2.5"></th>
          {/if}
          {#each columns as col (col.id)}
            <th
              class={cn(
                'px-4',
                dense ? 'py-2' : 'py-3',
                col.align === 'center' && 'text-center',
                col.align === 'right' && 'text-right',
              )}
              style={col.width ? `width: ${typeof col.width === 'number' ? `${col.width}px` : col.width};` : undefined}
            >
              {#if col.sortable}
                <button
                  type="button"
                  data-testid={`${testId}-sort-${col.id}`}
                  class="inline-flex items-center gap-1 font-semibold hover:text-magic-primary"
                  onclick={() => toggleSort(col)}
                >
                  <span>{col.header}</span>
                  <span aria-hidden="true">
                    {sortBy === col.id ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
                  </span>
                </button>
              {:else}
                {col.header}
              {/if}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
        {#if visibleRows.length === 0}
          <tr>
            <td
              colspan={columns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0)}
              class="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
              data-testid={`${testId}-empty`}
            >
              {emptyMessage}
            </td>
          </tr>
        {:else}
          {#each visibleRows as row, idx (getKey(row, idx))}
            {@const key = getKey(row, idx)}
            {@const isSelected = selectedRowKeys.includes(key)}
            {@const isExpanded = expandedRowKeys.includes(key)}
            <tr
              data-testid={`${testId}-row-${key}`}
              class={cn(
                'transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40',
                striped && idx % 2 === 1 && 'bg-slate-50/60 dark:bg-slate-800/25',
                isSelected && 'bg-magic-primary-soft/40',
              )}
            >
              {#if selectable}
                <td class="px-3 py-2">
                  <MagicCheckBox
                    testId={`${testId}-select-${key}`}
                    ariaLabel={`Select row ${key}`}
                    checked={isSelected}
                    onchange={(checked) => toggleSelect(key, checked)}
                  />
                </td>
              {/if}
              {#if expandable}
                <td class="px-2 py-2">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={`Expand row ${key}`}
                    data-testid={`${testId}-expand-${key}`}
                    class="rounded p-1 text-xs hover:bg-slate-200 dark:hover:bg-slate-700"
                    onclick={() => toggleExpand(key)}
                  >
                    {isExpanded ? '▾' : '▸'}
                  </button>
                </td>
              {/if}
              {#each columns as col (col.id)}
                {@const cellVal = col.accessorKey ? row[col.accessorKey] : row[col.id]}
                <td
                  class={cn(
                    'px-4',
                    dense ? 'py-2' : 'py-3',
                    col.align === 'center' && 'text-center',
                    col.align === 'right' && 'text-right',
                  )}
                >
                  {#if cellSlot}
                    {@render cellSlot(row, col, idx)}
                  {:else}
                    {cellVal ?? ''}
                  {/if}
                </td>
              {/each}
            </tr>
            {#if expandable && isExpanded}
              <tr data-testid={`${testId}-expanded-${key}`} class="bg-slate-50 dark:bg-slate-800/40">
                <td colspan={columns.length + (selectable ? 1 : 0) + 1} class="px-6 py-3 text-xs text-slate-600 dark:text-slate-300">
                  {#if expandedRowSlot}
                    {@render expandedRowSlot(row, idx)}
                  {:else}
                    {JSON.stringify(row)}
                  {/if}
                </td>
              </tr>
            {/if}
          {/each}
        {/if}
      </tbody>
    </table>
  </div>

  {#if paginated}
    <MagicPagination
      testId={`${testId}-pagination`}
      {page}
      {pageSize}
      totalItems={totalItems ?? sortedRows.length}
      showTotalCount={true}
      onpagechange={(next) => {
        page = next;
        onPageChange?.(next);
      }}
    />
  {/if}
</div>
