<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AlertMoleculeProps,
    AlertSeverity,
    AlertVariant,
    AtomicSize,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicButton } from '../../atoms';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicAlert` Svelte 5 molecule component.
   *
   * Extends `AlertMoleculeProps` with native `HTMLDivElement` attributes, action/dismiss
   * event callbacks, and an optional custom `actionSlot` `Snippet`.
   */
  export interface MagicAlertProps
    extends AlertMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'title'> {
    /** Invoked when the user clicks the dismiss (`✕`) button on a `dismissible` alert. */
    ondismiss?: () => void;
    /** Invoked when the user activates the built-in `actionLabel` button. */
    onaction?: () => void;
    /** Optional Svelte 5 `Snippet` replacing the default `MagicButton` action control. */
    actionSlot?: Snippet;
  }

  let {
    id,
    testId = 'magic-alert',
    ariaLabel,
    class: classProp,
    severity = 'info',
    variant = 'standard',
    title,
    message,
    icon,
    hideIcon = false,
    dismissible = false,
    actionLabel,
    size = 'md',
    ondismiss,
    onaction,
    actionSlot,
    ...restProps
  }: MagicAlertProps = $props();

  const SEVERITY_ICONS: Readonly<Record<AlertSeverity, string>> = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '⛔',
  };

  const VARIANT_CLASSES: Readonly<Record<AlertVariant, Record<AlertSeverity, string>>> = {
    standard: {
      info: 'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/60 dark:text-sky-100 dark:border-sky-800',
      success: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-100 dark:border-emerald-800',
      warning: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-100 dark:border-amber-800',
      error: 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/60 dark:text-rose-100 dark:border-rose-800',
    },
    filled: {
      info: 'bg-sky-600 text-white border-sky-600',
      success: 'bg-emerald-600 text-white border-emerald-600',
      warning: 'bg-amber-600 text-white border-amber-600',
      error: 'bg-rose-600 text-white border-rose-600',
    },
    outlined: {
      info: 'bg-transparent text-sky-700 border-sky-500 dark:text-sky-300',
      success: 'bg-transparent text-emerald-700 border-emerald-500 dark:text-emerald-300',
      warning: 'bg-transparent text-amber-700 border-amber-500 dark:text-amber-300',
      error: 'bg-transparent text-rose-700 border-rose-500 dark:text-rose-300',
    },
  };

  const SIZE_CLASSES: Readonly<Record<AtomicSize, string>> = {
    xs: 'px-3 py-2 text-xs',
    sm: 'px-3.5 py-2.5 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-5 py-3.5 text-base',
    xl: 'px-6 py-4 text-lg',
  };

  const resolvedIcon = $derived(icon ?? SEVERITY_ICONS[severity as AlertSeverity]);
</script>

<div
  {id}
  role="alert"
  aria-label={ariaLabel ?? title ?? message}
  data-testid={testId}
  data-severity={severity}
  data-variant={variant}
  class={cn(
    'magic-alert flex w-full items-start gap-3 rounded-xl border',
    VARIANT_CLASSES[variant as AlertVariant][severity as AlertSeverity],
    SIZE_CLASSES[size as AtomicSize],
    classProp as string | undefined,
  )}
  {...restProps}
>
  {#if !hideIcon}
    <span aria-hidden="true" class="shrink-0 leading-5" data-testid={`${testId}-icon`}>
      {resolvedIcon}
    </span>
  {/if}

  <div class="min-w-0 flex-1">
    {#if title}
      <div class="font-semibold" data-testid={`${testId}-title`}>{title}</div>
    {/if}
    <div data-testid={`${testId}-message`}>{message}</div>
  </div>

  {#if actionSlot}
    <div class="shrink-0">{@render actionSlot()}</div>
  {:else if actionLabel}
    <MagicButton
      label={actionLabel}
      size="xs"
      variant="text"
      color={variant === 'filled' ? 'neutral' : 'primary'}
      testId={`${testId}-action`}
      onclick={() => onaction?.()}
    />
  {/if}

  {#if dismissible}
    <button
      type="button"
      aria-label="Dismiss alert"
      data-testid={`${testId}-dismiss`}
      class="shrink-0 rounded p-1 text-xs opacity-75 hover:opacity-100"
      onclick={() => ondismiss?.()}
    >
      ✕
    </button>
  {/if}
</div>
