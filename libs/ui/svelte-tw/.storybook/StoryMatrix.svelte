<script lang="ts">
  import type { Component } from 'svelte';

  export interface StoryMatrixEntry {
    /** Optional caption rendered above the specimen in column/grid layouts. */
    readonly label?: string;
    /** Props forwarded to the rendered component specimen. */
    readonly props: Record<string, unknown>;
  }

  interface StoryMatrixProps {
    /** Svelte 5 component constructor to render for each entry. */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    component: Component<any>;
    /** Array of prop configurations rendered side-by-side or stacked. */
    items: readonly StoryMatrixEntry[];
    /** Arrangement layout (`row` flex-wrap, `column` stack, or 2-col `grid`). */
    layout?: 'row' | 'column' | 'grid';
  }

  let {
    component: MatrixComponent,
    items,
    layout = 'row',
  }: StoryMatrixProps = $props();
</script>

<div
  class={layout === 'column'
    ? 'flex flex-col gap-4'
    : layout === 'grid'
      ? 'grid grid-cols-1 md:grid-cols-2 gap-4 items-start'
      : 'flex flex-wrap items-center gap-3'}
>
  {#each items as entry, idx (entry.label ?? idx)}
    {#if entry.label}
      <div class="flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
          {entry.label}
        </span>
        <div>
          <MatrixComponent {...entry.props} />
        </div>
      </div>
    {:else}
      <MatrixComponent {...entry.props} />
    {/if}
  {/each}
</div>
