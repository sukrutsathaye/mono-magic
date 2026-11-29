<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    ColorIntent,
    TabItem,
    TabsMoleculeProps,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicBadge } from '../../atoms';
  import { cn, getColorIntentClasses } from '../../theme';

  /**
   * Props for the `MagicTabs` tabbed navigation and content panel molecule.
   *
   * Composes `MagicBadge` counters inside an ARIA `tablist` / `tabpanel` layout
   * with Svelte 5 bindable `activeTabId`, typed `ontabchange`, and custom `panelSlot`.
   */
  export interface MagicTabsProps
    extends TabsMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color'> {
    /** Callback invoked with `(tabId, item)` when an enabled tab is activated. */
    ontabchange?: (tabId: string, item: TabItem) => void;
    /** Optional Svelte 5 `Snippet<[TabItem]>` rendering custom panel content for each tab. */
    panelSlot?: Snippet<[TabItem]>;
  }

  let {
    id,
    testId = 'magic-tabs',
    ariaLabel = 'Tabs',
    class: classProp,
    items = [],
    activeTabId = $bindable<string | undefined>(undefined),
    defaultActiveTabId,
    orientation = 'horizontal',
    variant = 'primary',
    scrollable = false,
    lazy = false,
    color = 'primary',
    size = 'md',
    ontabchange,
    panelSlot,
    ...restProps
  }: MagicTabsProps = $props();

  let internalActiveId = $state(defaultActiveTabId ?? items[0]?.id ?? '');
  const currentTabId = $derived(activeTabId ?? internalActiveId);
  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));

  function selectTab(item: TabItem): void {
    if (item.disabled) return;
    if (activeTabId !== undefined) {
      activeTabId = item.id;
    } else {
      internalActiveId = item.id;
    }
    ontabchange?.(item.id, item);
  }
</script>

<div
  {id}
  data-testid={testId}
  data-orientation={orientation}
  data-variant={variant}
  data-size={size}
  class={cn(
    'magic-tabs flex w-full',
    orientation === 'vertical' ? 'flex-row gap-4' : 'flex-col',
    classProp as string | undefined,
  )}
  {...restProps}
>
  <div
    role="tablist"
    aria-label={ariaLabel}
    aria-orientation={orientation}
    data-testid={`${testId}-list`}
    class={cn(
      'flex border-slate-200 dark:border-slate-800',
      orientation === 'vertical' ? 'flex-col border-r pr-2 min-w-40' : 'flex-row border-b',
      scrollable && 'overflow-x-auto',
    )}
  >
    {#each items as item (item.id)}
      {@const selected = currentTabId === item.id}
      <button
        type="button"
        role="tab"
        aria-selected={selected}
        aria-controls={`${testId}-panel-${item.id}`}
        disabled={item.disabled}
        data-testid={`${testId}-tab-${item.id}`}
        class={cn(
          'inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors',
          orientation === 'vertical' ? 'border-r-2 -mr-px text-left' : 'border-b-2 -mb-px',
          selected
            ? cn('border-magic-primary', colorClasses.text)
            : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
          item.disabled && 'cursor-not-allowed opacity-45',
        )}
        onclick={() => selectTab(item)}
      >
        {#if item.icon}
          <span aria-hidden="true">{item.icon}</span>
        {/if}
        <span>{item.label}</span>
        {#if item.badgeContent !== undefined}
          <MagicBadge content={item.badgeContent} {color} size="xs" />
        {/if}
      </button>
    {/each}
  </div>

  <div class="min-w-0 flex-1 py-4">
    {#each items as item (item.id)}
      {@const selected = currentTabId === item.id}
      {#if selected || !lazy}
        <div
          id={`${testId}-panel-${item.id}`}
          role="tabpanel"
          hidden={!selected}
          data-testid={`${testId}-panel-${item.id}`}
          class={cn(!selected && 'hidden')}
        >
          {#if panelSlot}
            {@render panelSlot(item)}
          {:else if item.content}
            <p class="text-sm text-slate-700 dark:text-slate-300">{item.content}</p>
          {/if}
        </div>
      {/if}
    {/each}
  </div>
</div>
