<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AccordionAppearance,
    AccordionItem,
    AccordionMoleculeProps,
    AtomicSize,
  } from '@mono-magic/atomic-design-interfaces';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicAccordion` Svelte 5 molecule component.
   *
   * Extends the framework-agnostic `AccordionMoleculeProps` contract with native
   * `HTMLDivElement` attributes, expansion change callbacks, and a custom panel `Snippet`.
   */
  export interface MagicAccordionProps
    extends AccordionMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
    /** Invoked whenever the list of expanded panel IDs changes after user interaction. */
    onexpandedchange?: (expandedIds: readonly string[]) => void;
    /** Optional Svelte 5 `Snippet` receiving `(item, isExpanded)` to render custom panel content. */
    panelSlot?: Snippet<[AccordionItem, boolean]>;
  }

  let {
    id,
    testId = 'magic-accordion',
    ariaLabel,
    class: classProp,
    items = [],
    multiple = false,
    expandedIds = $bindable<readonly string[] | undefined>(undefined),
    defaultExpandedIds = [],
    appearance = 'outlined',
    size = 'md',
    onexpandedchange,
    panelSlot,
    ...restProps
  }: MagicAccordionProps = $props();

  let internalExpanded = $state<string[]>([
    ...(defaultExpandedIds ?? []),
    ...items.filter((i) => i.expanded).map((i) => i.id),
  ]);

  const activeIds = $derived(expandedIds ?? internalExpanded);

  const SIZE_CLASSES: Readonly<Record<AtomicSize, string>> = {
    xs: 'px-3 py-2 text-xs',
    sm: 'px-3.5 py-2.5 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-5 py-3.5 text-base',
    xl: 'px-6 py-4 text-lg',
  };

  function isExpanded(itemId: string): boolean {
    return activeIds.includes(itemId);
  }

  function toggleItem(item: AccordionItem): void {
    if (item.disabled) return;
    const currentlyOpen = isExpanded(item.id);
    let next: string[];
    if (currentlyOpen) {
      next = activeIds.filter((entry) => entry !== item.id);
    } else if (multiple) {
      next = [...activeIds, item.id];
    } else {
      next = [item.id];
    }
    if (expandedIds !== undefined) {
      expandedIds = next;
    } else {
      internalExpanded = next;
    }
    onexpandedchange?.(next);
  }
</script>

<div
  {id}
  data-testid={testId}
  data-appearance={appearance as AccordionAppearance}
  aria-label={ariaLabel}
  class={cn(
    'magic-accordion flex w-full flex-col divide-y divide-slate-200 dark:divide-slate-800 rounded-xl overflow-hidden',
    appearance === 'raised'
      ? 'bg-white dark:bg-slate-900 shadow-md border border-slate-200/70 dark:border-slate-800'
      : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700',
    classProp as string | undefined,
  )}
  {...restProps}
>
  {#each items as item (item.id)}
    {@const open = isExpanded(item.id)}
    <div data-testid={`${testId}-item-${item.id}`} data-expanded={open ? 'true' : 'false'}>
      <button
        type="button"
        disabled={item.disabled}
        aria-expanded={open}
        aria-controls={`${testId}-panel-${item.id}`}
        data-testid={`${testId}-trigger-${item.id}`}
        class={cn(
          'flex w-full items-center justify-between gap-3 text-left font-medium transition-colors',
          SIZE_CLASSES[size as AtomicSize],
          item.disabled
            ? 'cursor-not-allowed opacity-45 text-slate-400'
            : 'text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800/60',
        )}
        onclick={() => toggleItem(item)}
      >
        <span class="flex items-center gap-2.5 min-w-0">
          {#if item.icon}
            <span aria-hidden="true">{item.icon}</span>
          {/if}
          <span class="truncate">{item.title}</span>
          {#if item.summary}
            <span class="text-xs font-normal text-slate-500 dark:text-slate-400 truncate">
              {item.summary}
            </span>
          {/if}
        </span>
        <span aria-hidden="true" class={cn('text-xs transition-transform', open && 'rotate-180')}>
          ▾
        </span>
      </button>

      {#if open}
        <div
          id={`${testId}-panel-${item.id}`}
          role="region"
          data-testid={`${testId}-panel-${item.id}`}
          class="px-4 pb-4 pt-1 text-sm text-slate-600 dark:text-slate-300"
        >
          {#if panelSlot}
            {@render panelSlot(item, open)}
          {:else if item.content}
            <p>{item.content}</p>
          {/if}
        </div>
      {/if}
    </div>
  {/each}
</div>
