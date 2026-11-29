<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    CardActionItem,
    CardAppearance,
    CardImageSize,
    CardMoleculeProps,
    CardVariant,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicButton, MagicChip } from '../../atoms';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicCard` Svelte 5 molecule component.
   *
   * Extends `CardMoleculeProps` with native `HTMLDivElement` attributes, action/chip click
   * callbacks, and five composable Svelte 5 `Snippet` slots (`headerSlot`, `mediaSlot`,
   * `children`, `actionsSlot`, `footerSlot`).
   */
  export interface MagicCardProps
    extends CardMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'title'> {
    /** Invoked with the `CardActionItem` and its index when a built-in action button is clicked. */
    onactionclick?: (action: CardActionItem, index: number) => void;
    /** Invoked with the chip label and its index when a card metadata chip is clicked. */
    onchipclick?: (label: string, index: number) => void;
    /** Optional Svelte 5 `Snippet` overriding the default `title` / `subtitle` header block. */
    headerSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` overriding the top `imageSrc` media region. */
    mediaSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` overriding the default `content` body paragraph. */
    children?: Snippet;
    /** Optional Svelte 5 `Snippet` overriding the built-in `actions` button row. */
    actionsSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` rendered inside a bordered footer region below actions. */
    footerSlot?: Snippet;
  }

  let {
    id,
    testId = 'magic-card',
    ariaLabel,
    class: classProp,
    title,
    subtitle,
    content,
    imageSrc,
    imageAlt = '',
    imageSize = 'medium',
    appearance = 'raised',
    variant = 'basic',
    width,
    actions = [],
    chips = [],
    alignActions = 'end',
    onactionclick,
    onchipclick,
    headerSlot,
    mediaSlot,
    children,
    actionsSlot,
    footerSlot,
    ...restProps
  }: MagicCardProps = $props();

  const IMAGE_SIZE_CLASSES: Readonly<Record<CardImageSize, string>> = {
    small: 'h-28 w-full object-cover',
    medium: 'h-44 w-full object-cover',
    large: 'h-60 w-full object-cover',
    'extra-large': 'h-80 w-full object-cover',
    full: 'h-auto w-full object-cover',
  };

  const APPEARANCE_CLASSES: Readonly<Record<CardAppearance, string>> = {
    raised: 'bg-white dark:bg-slate-900 shadow-md border border-slate-200/70 dark:border-slate-800',
    outlined: 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shadow-none',
  };

  const hasActions = $derived(
    Boolean(actionsSlot) || (variant === 'with-actions' || actions.length > 0),
  );
  const hasChips = $derived(
    variant === 'with-chips' || chips.length > 0,
  );
</script>

<div
  {id}
  data-testid={testId}
  data-appearance={appearance}
  data-variant={variant as CardVariant}
  aria-label={ariaLabel ?? title}
  style={width ? `width: ${width};` : undefined}
  class={cn(
    'magic-card overflow-hidden rounded-2xl text-slate-900 dark:text-slate-100 transition-shadow',
    APPEARANCE_CLASSES[appearance as CardAppearance],
    classProp as string | undefined,
  )}
  {...restProps}
>
  {#if mediaSlot}
    <div data-testid={`${testId}-media`}>
      {@render mediaSlot()}
    </div>
  {:else if imageSrc}
    <img
      src={imageSrc}
      alt={imageAlt}
      data-testid={`${testId}-image`}
      class={IMAGE_SIZE_CLASSES[imageSize as CardImageSize]}
    />
  {/if}

  {#if headerSlot || title || subtitle}
    <div class="px-5 pt-4 pb-2" data-testid={`${testId}-header`}>
      {#if headerSlot}
        {@render headerSlot()}
      {:else}
        {#if title}
          <h3 class="text-lg font-semibold leading-snug">{title}</h3>
        {/if}
        {#if subtitle}
          <p class="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        {/if}
      {/if}
    </div>
  {/if}

  {#if children || content}
    <div class="px-5 py-2 text-sm text-slate-700 dark:text-slate-300" data-testid={`${testId}-content`}>
      {#if children}
        {@render children()}
      {:else if content}
        <p>{content}</p>
      {/if}
    </div>
  {/if}

  {#if hasChips && chips.length > 0}
    <div class="flex flex-wrap gap-2 px-5 py-2" data-testid={`${testId}-chips`}>
      {#each chips as chip, index (chip.id ?? chip.label)}
        <button
          type="button"
          disabled={chip.disabled}
          data-testid={`${testId}-chip-${index}`}
          class="bg-transparent p-0 border-0 cursor-pointer"
          onclick={() => onchipclick?.(chip.label, index)}
        >
          <MagicChip
            label={chip.label}
            disabled={chip.disabled}
            color="primary"
            testId={`${testId}-chip-inner-${index}`}
          />
        </button>
      {/each}
    </div>
  {/if}

  {#if hasActions && (actionsSlot || actions.length > 0)}
    <div
      class={cn(
        'flex flex-wrap items-center gap-2 px-5 pt-2 pb-4',
        alignActions === 'start' ? 'justify-start' : 'justify-end',
      )}
      data-testid={`${testId}-actions`}
    >
      {#if actionsSlot}
        {@render actionsSlot()}
      {:else}
        {#each actions as action, index (action.id ?? action.label)}
          <MagicButton
            label={action.label}
            variant={action.variant ?? 'text'}
            color={action.color ?? 'primary'}
            leadingIcon={action.icon}
            disabled={action.disabled ?? false}
            size="sm"
            testId={`${testId}-action-${index}`}
            onclick={() => onactionclick?.(action, index)}
          />
        {/each}
      {/if}
    </div>
  {/if}

  {#if footerSlot}
    <div class="border-t border-slate-200 dark:border-slate-800 px-5 py-3" data-testid={`${testId}-footer`}>
      {@render footerSlot()}
    </div>
  {/if}
</div>
