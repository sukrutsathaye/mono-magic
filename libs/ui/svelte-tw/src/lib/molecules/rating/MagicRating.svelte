<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AtomicSize,
    ColorIntent,
    RatingMoleculeProps,
  } from '@mono-magic/atomic-design-interfaces';
  import { cn, getColorIntentClasses } from '../../theme';

  /**
   * Props for the `MagicRating` star/glyph rating molecule.
   *
   * Extends `RatingMoleculeProps` with Svelte 5 bindable `value` state and a
   * typed numeric `onchange` callback.
   */
  export interface MagicRatingProps
    extends RatingMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color' | 'onchange'> {
    /** Callback invoked with the selected numeric score when an enabled star is clicked. */
    onchange?: (value: number) => void;
  }

  let {
    id,
    testId = 'magic-rating',
    ariaLabel,
    class: classProp,
    value = $bindable<number | undefined>(undefined),
    defaultValue = 0,
    max = 5,
    precision = 1,
    readOnly = false,
    disabled = false,
    showValue = false,
    reviewCount,
    icon = '★',
    emptyIcon = '☆',
    color = 'warning',
    size = 'md',
    label = 'Rating',
    onchange,
    ...restProps
  }: MagicRatingProps = $props();

  let internalValue = $state(defaultValue);
  const currentValue = $derived(value ?? internalValue);
  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));

  const SIZE_CLASSES: Readonly<Record<AtomicSize, string>> = {
    xs: 'text-sm',
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  function setRating(next: number): void {
    if (disabled || readOnly) return;
    if (value !== undefined) {
      value = next;
    } else {
      internalValue = next;
    }
    onchange?.(next);
  }
</script>

<div
  {id}
  role="radiogroup"
  aria-label={ariaLabel ?? label}
  data-testid={testId}
  data-precision={precision}
  class={cn('magic-rating inline-flex items-center gap-2', disabled && 'opacity-50', classProp as string | undefined)}
  {...restProps}
>
  <div class="inline-flex items-center gap-0.5">
    {#each Array.from({ length: max }, (_, i) => i + 1) as star (star)}
      {@const filled = currentValue >= star}
      <button
        type="button"
        role="radio"
        aria-checked={Math.ceil(currentValue) === star}
        aria-label={`${star} of ${max} stars`}
        disabled={disabled || readOnly}
        data-testid={`${testId}-star-${star}`}
        class={cn(
          'bg-transparent p-0.5 leading-none transition-transform',
          SIZE_CLASSES[size as AtomicSize],
          filled ? colorClasses.text : 'text-slate-300 dark:text-slate-600',
          !disabled && !readOnly && 'cursor-pointer hover:scale-110',
        )}
        onclick={() => setRating(star)}
      >
        {filled ? icon : emptyIcon}
      </button>
    {/each}
  </div>

  {#if showValue}
    <span class="text-sm font-medium text-slate-700 dark:text-slate-200" data-testid={`${testId}-value`}>
      {currentValue.toFixed(precision === 0.5 ? 1 : 0)}
    </span>
  {/if}

  {#if reviewCount !== undefined}
    <span class="text-xs text-slate-500 dark:text-slate-400" data-testid={`${testId}-count`}>
      ({reviewCount})
    </span>
  {/if}
</div>
