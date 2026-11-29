<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    DialogActionItem,
    DialogMoleculeProps,
    DialogSize,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicButton } from '../../atoms';
  import { cn } from '../../theme';

  /**
   * Props for the `MagicDialog` Svelte 5 molecule component.
   *
   * Extends `DialogMoleculeProps` with native `HTMLDivElement` attributes, open-state and
   * action callbacks, and composable Svelte 5 `Snippet` regions (`headerSlot`, `children`, `footerSlot`).
   */
  export interface MagicDialogProps
    extends DialogMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'title'> {
    /** Invoked with the next boolean `open` state when dismissed via close button, backdrop, or Escape. */
    onopenchange?: (open: boolean) => void;
    /** Invoked with the `DialogActionItem` and its index when a footer action button is clicked. */
    onactionclick?: (action: DialogActionItem, index: number) => void;
    /** Optional Svelte 5 `Snippet` overriding the default `title` / `subtitle` header content. */
    headerSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` overriding the default `content` dialog body. */
    children?: Snippet;
    /** Optional Svelte 5 `Snippet` overriding the default `actions` footer bar. */
    footerSlot?: Snippet;
  }

  let {
    id,
    testId = 'magic-dialog',
    ariaLabel,
    class: classProp,
    open = $bindable(false),
    title,
    subtitle,
    content,
    size = 'md',
    dismissible = true,
    closeOnBackdropClick = true,
    closeOnEscape = true,
    showCloseButton = true,
    scrollable = false,
    actions = [],
    alignActions = 'end',
    onopenchange,
    onactionclick,
    headerSlot,
    children,
    footerSlot,
    ...restProps
  }: MagicDialogProps = $props();

  const SIZE_CLASSES: Readonly<Record<DialogSize, string>> = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    fullscreen: 'max-w-none h-full w-full rounded-none',
  };

  function closeDialog(): void {
    if (!dismissible) return;
    open = false;
    onopenchange?.(false);
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && open && closeOnEscape && dismissible) {
      event.preventDefault();
      closeDialog();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    data-testid={`${testId}-backdrop`}
    onclick={(event) => {
      if (event.target === event.currentTarget && closeOnBackdropClick) {
        closeDialog();
      }
    }}
    role="presentation"
  >
    <div
      {id}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel ?? title ?? 'Dialog'}
      data-testid={testId}
      data-size={size}
      class={cn(
        'magic-dialog flex w-full flex-col rounded-2xl bg-white shadow-2xl dark:bg-slate-900 dark:text-slate-100',
        SIZE_CLASSES[size as DialogSize],
        scrollable && 'max-h-[85vh]',
        classProp as string | undefined,
      )}
      {...restProps}
    >
      {#if headerSlot || title || subtitle || showCloseButton}
        <div class="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          {#if headerSlot}
            {@render headerSlot()}
          {:else}
            <div>
              {#if title}
                <h2 class="text-lg font-semibold" data-testid={`${testId}-title`}>{title}</h2>
              {/if}
              {#if subtitle}
                <p class="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
              {/if}
            </div>
          {/if}

          {#if showCloseButton && dismissible}
            <button
              type="button"
              aria-label="Close dialog"
              data-testid={`${testId}-close`}
              class="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              onclick={closeDialog}
            >
              ✕
            </button>
          {/if}
        </div>
      {/if}

      <div
        class={cn('px-6 py-4 text-sm text-slate-700 dark:text-slate-300', scrollable && 'overflow-y-auto')}
        data-testid={`${testId}-content`}
      >
        {#if children}
          {@render children()}
        {:else if content}
          <p>{content}</p>
        {/if}
      </div>

      {#if footerSlot || actions.length > 0}
        <div
          class={cn(
            'flex flex-wrap items-center gap-2 border-t border-slate-200 px-6 py-3 dark:border-slate-800',
            alignActions === 'start' ? 'justify-start' : 'justify-end',
          )}
          data-testid={`${testId}-footer`}
        >
          {#if footerSlot}
            {@render footerSlot()}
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
    </div>
  </div>
{/if}
