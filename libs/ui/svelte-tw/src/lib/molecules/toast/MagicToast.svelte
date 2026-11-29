<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AlertSeverity,
    ToastMoleculeProps,
    ToastPosition,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicButton } from '../../atoms';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicToast` transient status notification molecule.
   *
   * Composes `MagicButton` for inline actions with Svelte 5 bindable `open` state,
   * optional auto-dismiss timer, and typed action/dismiss callbacks.
   */
  export interface MagicToastProps
    extends ToastMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'title'> {
    /** Callback invoked when the toast is dismissed manually or via auto-dismiss timer. */
    ondismiss?: () => void;
    /** Callback invoked when the optional inline action button is clicked. */
    onaction?: () => void;
  }

  let {
    id,
    testId = 'magic-toast',
    ariaLabel,
    class: classProp,
    open = $bindable(true),
    severity = 'info',
    title,
    message,
    duration = null,
    position = 'bottom-right',
    dismissible = true,
    actionLabel,
    ondismiss,
    onaction,
    ...restProps
  }: MagicToastProps = $props();

  const SEVERITY_CLASSES: Readonly<Record<AlertSeverity, string>> = {
    info: 'bg-slate-900 text-white border-sky-500',
    success: 'bg-emerald-900 text-white border-emerald-400',
    warning: 'bg-amber-900 text-white border-amber-400',
    error: 'bg-rose-900 text-white border-rose-400',
  };

  const POSITION_CLASSES: Readonly<Record<ToastPosition, string>> = {
    'top-left': 'top-4 left-4',
    'top-center': 'top-4 left-1/2 -translate-x-1/2',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
    'bottom-right': 'bottom-4 right-4',
  };

  $effect(() => {
    if (!open || duration === null || duration <= 0) return;
    const timer = setTimeout(() => {
      open = false;
      ondismiss?.();
    }, duration);
    return () => clearTimeout(timer);
  });

  function handleDismiss(): void {
    open = false;
    ondismiss?.();
  }
</script>

{#if open}
  <div
    {id}
    role="status"
    aria-live="polite"
    aria-label={ariaLabel ?? title ?? message}
    data-testid={testId}
    data-severity={severity}
    data-position={position}
    class={cn(
      'magic-toast fixed z-50 flex min-w-72 max-w-md items-center gap-3 rounded-xl border-l-4 px-4 py-3 shadow-xl',
      SEVERITY_CLASSES[severity as AlertSeverity],
      POSITION_CLASSES[position as ToastPosition],
      classProp as string | undefined,
    )}
    {...restProps}
  >
    <div class="min-w-0 flex-1">
      {#if title}
        <div class="text-sm font-semibold" data-testid={`${testId}-title`}>{title}</div>
      {/if}
      <div class="text-sm opacity-95" data-testid={`${testId}-message`}>{message}</div>
    </div>

    {#if actionLabel}
      <MagicButton
        label={actionLabel}
        size="xs"
        variant="text"
        color="neutral"
        testId={`${testId}-action`}
        onclick={() => onaction?.()}
      />
    {/if}

    {#if dismissible}
      <button
        type="button"
        aria-label="Dismiss notification"
        data-testid={`${testId}-dismiss`}
        class="rounded p-1 text-xs opacity-75 hover:opacity-100"
        onclick={handleDismiss}
      >
        ✕
      </button>
    {/if}
  </div>
{/if}
