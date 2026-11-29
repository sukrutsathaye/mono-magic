<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    MagicShowcaseCatalogProps as MagicShowcaseCatalogContractProps,
    MagicShowcaseColumns,
    MagicShowcaseStatus,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicBadge, MagicButton, MagicProgressIndicator } from '../../atoms';
  import MagicCard from '../../molecules/card/MagicCard.svelte';
  import MagicSearchBar from '../../molecules/search-bar/MagicSearchBar.svelte';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicShowcaseCatalog` filterable portfolio & showcase grid organism.
   *
   * Composes `MagicCard`, `MagicSearchBar`, `MagicButton`, `MagicBadge`, and
   * `MagicProgressIndicator` with Svelte 5 bindable category and search filters.
   */
  export interface MagicShowcaseCatalogProps
    extends MagicShowcaseCatalogContractProps,
      Omit<HTMLAttributes<HTMLElement>, 'id' | 'color' | 'title'> {}

  let {
    id,
    testId = 'magic-showcase-catalog',
    ariaLabel = 'Showcase catalog',
    class: classProp,
    title,
    subtitle,
    items = [],
    categories,
    selectedCategory = $bindable('All'),
    onCategoryChange,
    searchable = true,
    searchQuery = $bindable(''),
    searchPlaceholder = 'Search showcases...',
    onSearchChange,
    columns = 3,
    emptyMessage = 'No matching showcase items.',
    color = 'primary',
    size = 'md',
    ...restProps
  }: MagicShowcaseCatalogProps = $props();

  const derivedCategories = $derived.by(() => {
    const base = categories && categories.length > 0
      ? [...categories]
      : Array.from(new Set(items.map((item) => item.category)));
    return base.includes('All') ? base : ['All', ...base];
  });

  const filteredItems = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const catOk = !selectedCategory || selectedCategory === 'All' || item.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.description ?? '').toLowerCase().includes(q) ||
        (item.framework ?? '').toLowerCase().includes(q)
      );
    });
  });

  const GRID_COLS: Readonly<Record<MagicShowcaseColumns, string>> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  };

  const STATUS_COLOR: Readonly<Record<MagicShowcaseStatus, 'success' | 'warning' | 'error' | 'neutral'>> = {
    passing: 'success',
    warning: 'warning',
    failing: 'error',
    pending: 'neutral',
  };

  function selectCategory(cat: string): void {
    selectedCategory = cat;
    onCategoryChange?.(cat);
  }
</script>

<section
  {id}
  aria-label={ariaLabel}
  data-testid={testId}
  data-size={size}
  data-color={color}
  class={cn('magic-showcase-catalog flex w-full flex-col gap-5', classProp as string | undefined)}
  {...restProps}
>
  {#if title || subtitle}
    <div>
      {#if title}
        <h2 class="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h2>
      {/if}
      {#if subtitle}
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      {/if}
    </div>
  {/if}

  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Categories">
      {#each derivedCategories as cat (cat)}
        {@const active = (selectedCategory || 'All') === cat}
        <MagicButton
          label={cat}
          size="sm"
          variant={active ? 'filled' : 'outlined'}
          color={active ? color : 'neutral'}
          testId={`${testId}-category-${cat}`}
          onclick={() => selectCategory(cat)}
        />
      {/each}
    </div>

    {#if searchable}
      <div class="w-64">
        <MagicSearchBar
          testId={`${testId}-search`}
          placeholder={searchPlaceholder}
          submitLabel="Search"
          size="sm"
          bind:query={searchQuery}
          onquerychange={(q) => onSearchChange?.(q)}
          onsearch={(q) => onSearchChange?.(q)}
        />
      </div>
    {/if}
  </div>

  {#if filteredItems.length === 0}
    <div
      data-testid={`${testId}-empty`}
      class="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700"
    >
      {emptyMessage}
    </div>
  {:else}
    <div class={cn('grid gap-4', GRID_COLS[columns as MagicShowcaseColumns])}>
      {#each filteredItems as item (item.id)}
        <MagicCard
          testId={`showcase-card-${item.id}`}
          title={item.title}
          subtitle={item.framework ?? item.packageName}
          content={item.description}
          chips={(item.tags ?? []).map((t) => ({ label: t }))}
          actions={[
            ...(item.secondaryLabel ? [{ label: item.secondaryLabel, variant: 'text' as const }] : []),
            { label: item.primaryLabel ?? 'Open', variant: 'filled' as const, color },
          ]}
        >
          {#if item.status || (item.metrics && item.metrics.length > 0)}
            <div class="space-y-2">
              {#if item.description}
                <p class="text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
              {/if}
              {#if item.status}
                <MagicBadge content={item.status} color={STATUS_COLOR[item.status]} size="xs" />
              {/if}
              {#if item.metrics}
                {#each item.metrics as metric (metric.label)}
                  <div class="space-y-1">
                    <div class="flex justify-between text-xs text-slate-500">
                      <span>{metric.label}</span>
                      <span>{metric.value}%</span>
                    </div>
                    <MagicProgressIndicator
                      type="bar"
                      mode="determinate"
                      value={metric.value}
                      size="xs"
                      color={metric.threshold && metric.value < metric.threshold ? 'warning' : 'success'}
                    />
                  </div>
                {/each}
              {/if}
            </div>
          {/if}
        </MagicCard>
      {/each}
    </div>
  {/if}
</section>
