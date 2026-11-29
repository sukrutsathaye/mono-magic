<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AtomicSize,
    BreadcrumbItem,
    BreadcrumbsMoleculeProps,
    ColorIntent,
  } from '@mono-magic/atomic-design-interfaces';
  import { cn, getColorIntentClasses } from '../../theme';

  /**
   * Props for the `MagicBreadcrumbs` Svelte 5 molecule component.
   *
   * Extends `BreadcrumbsMoleculeProps` with native `<nav>` HTML attributes and an item
   * activation callback while preserving contract-first `id` and `ColorIntent` `color` typing.
   */
  export interface MagicBreadcrumbsProps
    extends BreadcrumbsMoleculeProps,
      Omit<HTMLAttributes<HTMLElement>, 'id' | 'color'> {
    /** Invoked with the activated `BreadcrumbItem` and its zero-based index when a trail item is clicked. */
    onitemclick?: (item: BreadcrumbItem, index: number) => void;
  }

  let {
    id,
    testId = 'magic-breadcrumbs',
    ariaLabel = 'Breadcrumb',
    class: classProp,
    items = [],
    separator = '/',
    maxItems,
    itemsBeforeCollapse = 1,
    itemsAfterCollapse = 1,
    color = 'primary',
    size = 'md',
    disabled = false,
    onitemclick,
    ...restProps
  }: MagicBreadcrumbsProps = $props();

  let expanded = $state(false);
  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));

  const SIZE_CLASSES: Readonly<Record<AtomicSize, string>> = {
    xs: 'text-xs gap-1',
    sm: 'text-sm gap-1.5',
    md: 'text-sm gap-2',
    lg: 'text-base gap-2.5',
    xl: 'text-lg gap-3',
  };

  const displayItems = $derived.by(() => {
    if (expanded || !maxItems || items.length <= maxItems) {
      return items.map((item, idx) => ({ kind: 'item' as const, item, index: idx }));
    }
    const before = items
      .slice(0, itemsBeforeCollapse)
      .map((item, idx) => ({ kind: 'item' as const, item, index: idx }));
    const afterStart = Math.max(itemsBeforeCollapse, items.length - itemsAfterCollapse);
    const after = items
      .slice(afterStart)
      .map((item, offset) => ({ kind: 'item' as const, item, index: afterStart + offset }));
    return [...before, { kind: 'ellipsis' as const }, ...after];
  });
</script>

<nav
  {id}
  aria-label={ariaLabel}
  data-testid={testId}
  class={cn('magic-breadcrumbs', classProp as string | undefined)}
  {...restProps}
>
  <ol class={cn('flex flex-wrap items-center', SIZE_CLASSES[size as AtomicSize])}>
    {#each displayItems as entry, pos (entry.kind === 'ellipsis' ? 'ellipsis' : entry.item.id)}
      {#if pos > 0}
        <li aria-hidden="true" class="text-slate-400 select-none">{separator}</li>
      {/if}

      {#if entry.kind === 'ellipsis'}
        <li>
          <button
            type="button"
            {disabled}
            aria-label="Show full breadcrumb path"
            data-testid={`${testId}-ellipsis`}
            class="rounded px-1.5 py-0.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            onclick={() => {
              expanded = true;
            }}
          >
            …
          </button>
        </li>
      {:else}
        {@const isCurrent = Boolean(entry.item.current) || entry.index === items.length - 1}
        {@const isDisabled = disabled || Boolean(entry.item.disabled)}
        <li>
          {#if entry.item.href && !isCurrent && !isDisabled}
            <a
              href={entry.item.href}
              data-testid={`${testId}-item-${entry.item.id}`}
              class={cn('inline-flex items-center gap-1 hover:underline', colorClasses.text)}
              onclick={() => onitemclick?.(entry.item, entry.index)}
            >
              {#if entry.item.icon}
                <span aria-hidden="true">{entry.item.icon}</span>
              {/if}
              <span>{entry.item.label}</span>
            </a>
          {:else}
            <button
              type="button"
              disabled={isDisabled || isCurrent}
              aria-current={isCurrent ? 'page' : undefined}
              data-testid={`${testId}-item-${entry.item.id}`}
              class={cn(
                'inline-flex items-center gap-1 bg-transparent p-0',
                isCurrent
                  ? 'font-semibold text-slate-900 dark:text-slate-100'
                  : isDisabled
                    ? 'cursor-not-allowed opacity-45 text-slate-400'
                    : cn('hover:underline cursor-pointer', colorClasses.text),
              )}
              onclick={() => onitemclick?.(entry.item, entry.index)}
            >
              {#if entry.item.icon}
                <span aria-hidden="true">{entry.item.icon}</span>
              {/if}
              <span>{entry.item.label}</span>
            </button>
          {/if}
        </li>
      {/if}
    {/each}
  </ol>
</nav>
