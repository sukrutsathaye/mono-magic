<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    ColorIntent,
    ListItemAppearance,
    ListItemMoleculeProps,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicBadge } from '../../atoms';
  import MagicAvatar from '../avatar/MagicAvatar.svelte';
  import { cn, getColorIntentClasses } from '../../theme';

  /**
   * Props for the `MagicListItem` Svelte 5 molecule component.
   *
   * Extends `ListItemMoleculeProps` with native `HTMLDivElement` attributes, click activation
   * handling, and leading/trailing Svelte 5 `Snippet` slots.
   */
  export interface MagicListItemProps
    extends ListItemMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color'> {
    /** Invoked on pointer click or keyboard `Enter`/`Space` activation when not `disabled`. */
    onclick?: (event: MouseEvent) => void;
    /** Optional Svelte 5 `Snippet` overriding the built-in leading avatar or icon. */
    leadingSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` overriding the built-in trailing text, badge, and icon. */
    trailingSlot?: Snippet;
  }

  let {
    id,
    testId = 'magic-list-item',
    ariaLabel,
    class: classProp,
    primaryText,
    secondaryText,
    overlineText,
    leadingIcon,
    leadingAvatarText,
    leadingAvatarSrc,
    trailingIcon,
    trailingText,
    trailingBadge,
    interactive = false,
    selectable = false,
    selected = $bindable(false),
    disabled = false,
    divider = false,
    dense = false,
    color = 'primary',
    size = 'md',
    appearance = 'standard',
    onclick,
    leadingSlot,
    trailingSlot,
    ...restProps
  }: MagicListItemProps = $props();

  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));
  const isClickable = $derived((interactive || selectable) && !disabled);

  const APPEARANCE_CLASSES: Readonly<Record<ListItemAppearance, string>> = {
    standard: 'bg-transparent',
    outlined: 'rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900',
    filled: 'rounded-xl bg-slate-100 dark:bg-slate-800/80',
  };

  function handleActivate(event: MouseEvent): void {
    if (disabled) return;
    if (selectable) {
      selected = !selected;
    }
    onclick?.(event);
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  {id}
  role={selectable ? 'option' : interactive ? 'button' : 'listitem'}
  aria-selected={selectable ? selected : undefined}
  aria-disabled={disabled ? 'true' : undefined}
  aria-label={ariaLabel ?? primaryText}
  tabindex={isClickable ? 0 : undefined}
  data-testid={testId}
  data-selected={selected ? 'true' : 'false'}
  data-size={size}
  class={cn(
    'magic-list-item flex w-full items-center gap-3 px-4 transition-colors',
    dense ? 'py-2' : 'py-3',
    APPEARANCE_CLASSES[appearance as ListItemAppearance],
    divider && 'border-b border-slate-200 dark:border-slate-800',
    selected && colorClasses.soft,
    isClickable && 'cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800/60',
    disabled && 'cursor-not-allowed opacity-45',
    classProp as string | undefined,
  )}
  onclick={handleActivate}
  onkeydown={(event) => {
    if (isClickable && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      handleActivate(event as unknown as MouseEvent);
    }
  }}
  {...restProps}
>
  {#if leadingSlot}
    <div class="shrink-0" data-testid={`${testId}-leading`}>{@render leadingSlot()}</div>
  {:else if leadingAvatarSrc || leadingAvatarText}
    <MagicAvatar
      src={leadingAvatarSrc}
      initials={leadingAvatarText}
      size={dense ? 'sm' : 'md'}
      {color}
      testId={`${testId}-avatar`}
    />
  {:else if leadingIcon}
    <span aria-hidden="true" class="shrink-0 text-lg" data-testid={`${testId}-leading-icon`}>
      {leadingIcon}
    </span>
  {/if}

  <div class="min-w-0 flex-1">
    {#if overlineText}
      <div class="text-[11px] font-medium uppercase tracking-wider text-slate-400">
        {overlineText}
      </div>
    {/if}
    <div class="truncate text-sm font-medium text-slate-900 dark:text-slate-100" data-testid={`${testId}-primary`}>
      {primaryText}
    </div>
    {#if secondaryText}
      <div class="truncate text-xs text-slate-500 dark:text-slate-400" data-testid={`${testId}-secondary`}>
        {secondaryText}
      </div>
    {/if}
  </div>

  {#if trailingSlot}
    <div class="shrink-0" data-testid={`${testId}-trailing`}>{@render trailingSlot()}</div>
  {:else}
    <div class="flex shrink-0 items-center gap-2">
      {#if trailingText}
        <span class="text-xs text-slate-500 dark:text-slate-400">{trailingText}</span>
      {/if}
      {#if trailingBadge !== undefined}
        <MagicBadge content={trailingBadge} {color} size="xs" />
      {/if}
      {#if trailingIcon}
        <span aria-hidden="true" class="text-slate-400">{trailingIcon}</span>
      {/if}
    </div>
  {/if}
</div>
