<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AtomicSize,
    AvatarMoleculeProps,
    AvatarShape,
    AvatarStatus,
    ColorIntent,
  } from '@mono-magic/atomic-design-interfaces';
  import { cn, getColorIntentClasses } from '../../theme';

  /**
   * Props for the `MagicAvatar` Svelte 5 molecule component.
   *
   * Extends `AvatarMoleculeProps` with native `HTMLDivElement` attributes while preserving
   * contract-first `id` and `ColorIntent` `color` typing.
   */
  export interface MagicAvatarProps
    extends AvatarMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color'> {}

  let {
    id,
    testId = 'magic-avatar',
    ariaLabel,
    class: classProp,
    src,
    alt,
    name,
    initials,
    icon,
    size = 'md',
    color = 'primary',
    shape = 'circle',
    status,
    statusLabel,
    ...restProps
  }: MagicAvatarProps = $props();

  let imgFailed = $state(false);

  const SIZE_CLASSES: Readonly<Record<AtomicSize, string>> = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-16 w-16 text-xl',
  };

  const SHAPE_CLASSES: Readonly<Record<AvatarShape, string>> = {
    circle: 'rounded-full',
    rounded: 'rounded-xl',
    square: 'rounded-none',
  };

  const STATUS_CLASSES: Readonly<Record<AvatarStatus, string>> = {
    online: 'bg-emerald-500',
    busy: 'bg-rose-500',
    offline: 'bg-slate-400',
  };

  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));

  const derivedInitials = $derived.by(() => {
    if (initials) return initials.slice(0, 2).toUpperCase();
    if (!name) return '';
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  });
</script>

<div
  {id}
  data-testid={testId}
  data-shape={shape}
  data-size={size}
  role="img"
  aria-label={ariaLabel ?? alt ?? name ?? 'Avatar'}
  class={cn(
    'magic-avatar relative inline-flex shrink-0 items-center justify-center font-semibold select-none',
    SIZE_CLASSES[size as AtomicSize],
    SHAPE_CLASSES[shape as AvatarShape],
    (!src || imgFailed) && colorClasses.solid,
    classProp as string | undefined,
  )}
  {...restProps}
>
  {#if src && !imgFailed}
    <img
      {src}
      alt={alt ?? name ?? 'Avatar'}
      data-testid={`${testId}-img`}
      class={cn('h-full w-full object-cover', SHAPE_CLASSES[shape as AvatarShape])}
      onerror={() => {
        imgFailed = true;
      }}
    />
  {:else if derivedInitials}
    <span data-testid={`${testId}-initials`}>{derivedInitials}</span>
  {:else if icon}
    <span aria-hidden="true" data-testid={`${testId}-icon`}>{icon}</span>
  {:else}
    <span aria-hidden="true">👤</span>
  {/if}

  {#if status}
    <span
      data-testid={`${testId}-status`}
      aria-label={statusLabel ?? status}
      class={cn(
        'absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-slate-900',
        STATUS_CLASSES[status as AvatarStatus],
      )}
    ></span>
  {/if}
</div>
