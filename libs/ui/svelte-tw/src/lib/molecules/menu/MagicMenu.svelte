<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    MenuCloseReason,
    MenuItem,
    MenuMoleculeProps,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicButton } from '../../atoms';
  import { cn } from '../../theme';

  export interface MagicMenuProps
    extends MenuMoleculeProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color'> {
    open?: boolean;
    onitemclick?: (item: MenuItem, index: number) => void;
    onopenchange?: (open: boolean, reason?: MenuCloseReason) => void;
    triggerSlot?: Snippet;
  }

  let {
    id,
    testId = 'magic-menu',
    ariaLabel = 'Menu',
    class: classProp,
    items = [],
    triggerLabel = 'Open Menu',
    triggerIcon = '⋮',
    triggerType = 'button',
    xPosition = 'after',
    yPosition = 'below',
    overlapTrigger = false,
    hasBackdrop = false,
    disabled = false,
    size = 'md',
    color = 'primary',
    open = $bindable(false),
    onitemclick,
    onopenchange,
    triggerSlot,
    ...restProps
  }: MagicMenuProps = $props();

  function setOpen(next: boolean, reason?: MenuCloseReason): void {
    open = next;
    onopenchange?.(next, reason);
  }

  function toggleMenu(): void {
    if (disabled) return;
    setOpen(!open, 'click');
  }

  function handleSelect(item: MenuItem, index: number): void {
    if (item.disabled) return;
    onitemclick?.(item, index);
    setOpen(false, 'click');
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false, 'keydown');
    }
  }
</script>

<div
  {id}
  data-testid={testId}
  data-open={open ? 'true' : 'false'}
  class={cn('magic-menu relative inline-block', classProp as string | undefined)}
  onkeydown={handleKeydown}
  {...restProps}
>
  {#if triggerSlot}
    <button
      type="button"
      {disabled}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={ariaLabel}
      data-testid={`${testId}-trigger`}
      onclick={toggleMenu}
    >
      {@render triggerSlot()}
    </button>
  {:else}
    <MagicButton
      label={triggerType === 'icon' ? '' : triggerLabel}
      kind={triggerType === 'icon' ? 'icon' : 'default'}
      leadingIcon={triggerType === 'icon' ? triggerIcon : undefined}
      ariaLabel={triggerType === 'icon' ? ariaLabel : triggerLabel}
      {color}
      {size}
      {disabled}
      variant="outlined"
      testId={`${testId}-trigger`}
      onclick={toggleMenu}
    />
  {/if}

  {#if open && hasBackdrop}
    <div
      class="fixed inset-0 z-30 bg-black/20"
      data-testid={`${testId}-backdrop`}
      onclick={() => setOpen(false, 'click')}
      aria-hidden="true"
    ></div>
  {/if}

  {#if open}
    <div
      role="menu"
      aria-label={ariaLabel}
      data-testid={`${testId}-panel`}
      class={cn(
        'absolute z-40 min-w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900',
        yPosition === 'above' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
        xPosition === 'before' ? 'right-0' : 'left-0',
        overlapTrigger && 'mt-0 mb-0',
      )}
    >
      {#each items as item, index (item.id ?? item.label)}
        {#if item.link}
          <a
            href={item.disabled ? undefined : item.link}
            role={item.role ?? 'menuitem'}
            aria-disabled={item.disabled ? 'true' : undefined}
            data-testid={`${testId}-item-${index}`}
            class={cn(
              'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
              item.disabled
                ? 'pointer-events-none opacity-45 text-slate-400'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
            )}
            onclick={() => handleSelect(item, index)}
          >
            {#if item.icon}
              <span aria-hidden="true">{item.icon}</span>
            {/if}
            <span>{item.label}</span>
          </a>
        {:else}
          <button
            type="button"
            role={item.role ?? 'menuitem'}
            disabled={item.disabled}
            data-testid={`${testId}-item-${index}`}
            class={cn(
              'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors',
              item.disabled
                ? 'cursor-not-allowed opacity-45 text-slate-400'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
            )}
            onclick={() => handleSelect(item, index)}
          >
            {#if item.icon}
              <span aria-hidden="true">{item.icon}</span>
            {/if}
            <span>{item.label}</span>
          </button>
        {/if}
      {/each}
    </div>
  {/if}
</div>
