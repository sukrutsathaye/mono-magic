<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    ColorIntent,
    PaginationMoleculeProps,
    PaginationShape,
    PaginationVariant,
  } from '@mono-magic/atomic-design-interfaces';
  import { cn, getColorIntentClasses } from '../../theme';

  /**
   * Props for the `MagicPagination` page navigation molecule.
   *
   * Extends `PaginationMoleculeProps` with Svelte 5 bindable `page` / `pageSize`
   * state and typed page and page-size change callbacks.
   */
  export interface MagicPaginationProps
    extends PaginationMoleculeProps,
      Omit<HTMLAttributes<HTMLElement>, 'id' | 'color'> {
    /** Callback invoked when the user navigates to a new 1-indexed page. */
    onpagechange?: (page: number) => void;
    /** Callback invoked when the user selects a new page size from the selector. */
    onpagesizechange?: (pageSize: number) => void;
  }

  let {
    id,
    testId = 'magic-pagination',
    ariaLabel = 'Pagination',
    class: classProp,
    page = $bindable<number | undefined>(undefined),
    defaultPage = 1,
    totalItems,
    pageSize = $bindable(10),
    pageSizeOptions = [10, 25, 50],
    siblingCount = 1,
    boundaryCount = 1,
    showFirstLast = false,
    showPageSizeSelector = false,
    showTotalCount = false,
    variant = 'outlined',
    shape = 'rounded',
    color = 'primary',
    size = 'md',
    disabled = false,
    onpagechange,
    onpagesizechange,
    ...restProps
  }: MagicPaginationProps = $props();

  let internalPage = $state(defaultPage);
  const currentPage = $derived(page ?? internalPage);
  const totalPages = $derived(Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize))));
  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));

  const pages = $derived.by(() => {
    const items: Array<number | 'ellipsis-start' | 'ellipsis-end'> = [];
    const startPages = Array.from({ length: Math.min(boundaryCount, totalPages) }, (_, i) => i + 1);
    const endStart = Math.max(totalPages - boundaryCount + 1, boundaryCount + 1);
    const endPages = Array.from({ length: Math.max(0, totalPages - endStart + 1) }, (_, i) => endStart + i);

    const siblingsStart = Math.max(
      Math.min(currentPage - siblingCount, totalPages - boundaryCount - siblingCount * 2 - 1),
      boundaryCount + 2,
    );
    const siblingsEnd = Math.min(
      Math.max(currentPage + siblingCount, boundaryCount + siblingCount * 2 + 2),
      endStart - 2,
    );

    items.push(...startPages);
    if (siblingsStart > boundaryCount + 2) {
      items.push('ellipsis-start');
    } else if (boundaryCount + 1 < endStart) {
      items.push(boundaryCount + 1);
    }

    for (let p = siblingsStart; p <= siblingsEnd; p++) {
      if (p > boundaryCount && p < endStart) items.push(p);
    }

    if (siblingsEnd < endStart - 2) {
      items.push('ellipsis-end');
    } else if (endStart - 1 > boundaryCount && !items.includes(endStart - 1)) {
      items.push(endStart - 1);
    }

    for (const p of endPages) {
      if (!items.includes(p)) items.push(p);
    }
    return items;
  });

  function goToPage(next: number): void {
    if (disabled || next < 1 || next > totalPages || next === currentPage) return;
    if (page !== undefined) {
      page = next;
    } else {
      internalPage = next;
    }
    onpagechange?.(next);
  }
</script>

<nav
  {id}
  aria-label={ariaLabel}
  data-testid={testId}
  data-variant={variant as PaginationVariant}
  data-shape={shape as PaginationShape}
  data-size={size}
  class={cn('magic-pagination flex flex-wrap items-center gap-3', classProp as string | undefined)}
  {...restProps}
>
  {#if showTotalCount}
    {@const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1}
    {@const end = Math.min(currentPage * pageSize, totalItems)}
    <span class="text-xs text-slate-500 dark:text-slate-400" data-testid={`${testId}-total`}>
      {start}-{end} of {totalItems}
    </span>
  {/if}

  <div class="flex items-center gap-1">
    {#if showFirstLast}
      <button
        type="button"
        disabled={disabled || currentPage <= 1}
        aria-label="First page"
        data-testid={`${testId}-first`}
        class={cn(
          'px-2.5 py-1.5 text-sm border border-slate-300 dark:border-slate-700 disabled:opacity-40',
          shape === 'circular' ? 'rounded-full' : 'rounded-lg',
        )}
        onclick={() => goToPage(1)}
      >
        «
      </button>
    {/if}

    <button
      type="button"
      disabled={disabled || currentPage <= 1}
      aria-label="Previous page"
      data-testid={`${testId}-prev`}
      class={cn(
        'px-2.5 py-1.5 text-sm border border-slate-300 dark:border-slate-700 disabled:opacity-40',
        shape === 'circular' ? 'rounded-full' : 'rounded-lg',
      )}
      onclick={() => goToPage(currentPage - 1)}
    >
      ‹
    </button>

    {#each pages as entry (entry)}
      {#if typeof entry === 'string'}
        <span class="px-2 text-slate-400">…</span>
      {:else}
        {@const active = entry === currentPage}
        <button
          type="button"
          {disabled}
          aria-current={active ? 'page' : undefined}
          data-testid={`${testId}-page-${entry}`}
          class={cn(
            'min-w-8 px-2.5 py-1.5 text-sm font-medium transition-colors',
            shape === 'circular' ? 'rounded-full' : 'rounded-lg',
            variant === 'outlined' && 'border border-slate-300 dark:border-slate-700',
            active
              ? colorClasses.solid
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
            disabled && 'opacity-45 cursor-not-allowed',
          )}
          onclick={() => goToPage(entry)}
        >
          {entry}
        </button>
      {/if}
    {/each}

    <button
      type="button"
      disabled={disabled || currentPage >= totalPages}
      aria-label="Next page"
      data-testid={`${testId}-next`}
      class={cn(
        'px-2.5 py-1.5 text-sm border border-slate-300 dark:border-slate-700 disabled:opacity-40',
        shape === 'circular' ? 'rounded-full' : 'rounded-lg',
      )}
      onclick={() => goToPage(currentPage + 1)}
    >
      ›
    </button>

    {#if showFirstLast}
      <button
        type="button"
        disabled={disabled || currentPage >= totalPages}
        aria-label="Last page"
        data-testid={`${testId}-last`}
        class={cn(
          'px-2.5 py-1.5 text-sm border border-slate-300 dark:border-slate-700 disabled:opacity-40',
          shape === 'circular' ? 'rounded-full' : 'rounded-lg',
        )}
        onclick={() => goToPage(totalPages)}
      >
        »
      </button>
    {/if}
  </div>

  {#if showPageSizeSelector}
    <select
      aria-label="Items per page"
      {disabled}
      value={pageSize}
      data-testid={`${testId}-page-size`}
      class="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
      onchange={(event) => {
        const nextSize = Number((event.currentTarget as HTMLSelectElement).value);
        pageSize = nextSize;
        onpagesizechange?.(nextSize);
      }}
    >
      {#each pageSizeOptions as opt (opt)}
        <option value={opt}>{opt} / page</option>
      {/each}
    </select>
  {/if}
</nav>
