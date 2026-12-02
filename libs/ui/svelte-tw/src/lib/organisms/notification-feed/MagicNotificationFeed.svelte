<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  /** Root Bits UI / HTML superset props for `MagicNotificationFeed`. */
  export interface MagicNotificationFeedProps extends HTMLAttributes<HTMLDivElement> {
    /** Primary accessible text or heading label. */
    label?: string;
    /** Visual style variant. */
    variant?: 'filled' | 'tonal' | 'outlined' | 'elevated' | 'text';
    /** Semantic size token. */
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    /** Disables interactive activation. */
    disabled?: boolean;
    /** Keeps disabled element focusable for tooltips/a11y. */
    disabledInteractive?: boolean;
    /** Displays inline busy state. */
    loading?: boolean;
    /** Two-way bindable value state. */
    value?: string;
    /** Optional default content snippet. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  let {
    label = 'MagicNotificationFeed',
    variant = 'filled',
    size = 'md',
    disabled = false,
    disabledInteractive = false,
    loading = false,
    value = $bindable(''),
    children,
    class: className = "",
    ...restProps
  }: MagicNotificationFeedProps = $props();
</script>

<div
  {...restProps}
  data-variant={variant}
  data-size={size}
  aria-disabled={disabled || disabledInteractive || undefined}
  aria-busy={loading || undefined}
  class={`magic-notification-feed ${className}`.trim()}
>
  {#if children}
    {@render children()}
  {:else}
    <span>{label}</span>
  {/if}
</div>
