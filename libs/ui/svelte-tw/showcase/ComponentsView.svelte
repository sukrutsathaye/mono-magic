<script lang="ts">
  import { MagicSearchBar } from '../src/index';
  import { showcaseHref } from './navigation';
  import StoryExample from './StoryExample.svelte';
  import { OVERLAY_COMPONENTS, SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT, TIER_ORDER, type ShowcaseEntry } from './stories';

  /** The components grid, or one component's detail page when `componentId` is set. */
  let { componentId }: { componentId?: string } = $props();
  let query = $state('');

  const entry = $derived(SHOWCASE_ENTRIES.find((item) => item.id === componentId));

  function matches(item: ShowcaseEntry, search: string): boolean {
    const normalized = search.trim().toLowerCase().replace(/^magic/, '');
    if (!normalized) return true;
    return [item.name.replace(/^Magic/, ''), item.tier, ...item.stories.map((story) => story.name)].some((text) => text.toLowerCase().includes(normalized));
  }

  const visible = $derived(SHOWCASE_ENTRIES.filter((item) => matches(item, query)));
  const groups = $derived(TIER_ORDER.map((tier) => ({ tier, items: visible.filter((item) => item.tier === tier) })).filter((group) => group.items.length > 0));
</script>

{#if entry}
  <a class="mb-5 inline-block text-sm font-semibold text-magic-primary no-underline" href={showcaseHref('components')}>← All components</a>
  <div class="mb-2 flex flex-wrap items-center gap-3">
    <h2 class="font-mono text-3xl font-semibold break-all">{entry.name}</h2>
    <span class="tag">{entry.tier}</span>
    <span class="tag">{entry.stories.length} examples</span>
  </div>
  <p class="muted mb-8 max-w-3xl">{entry.description}</p>
  <div class="grid min-w-0 gap-6">
    {#each entry.stories as story (story.id)}
      <StoryExample {story} tall={OVERLAY_COMPONENTS.has(entry.name)} />
    {/each}
  </div>
{:else}
  <p class="muted mb-4">{SHOWCASE_ENTRIES.length} components · {SHOWCASE_EXAMPLE_COUNT} live examples. Each card opens the component with every example from its Storybook stories, rendered live in the active theme, with the code to reproduce it.</p>
  <div class="mb-8 max-w-md">
    <MagicSearchBar id="gallery-search" ariaLabel="Search components" placeholder="Search components or examples…" bind:query />
    <p class="muted mt-2" role="status">{visible.length} of {SHOWCASE_ENTRIES.length} components</p>
  </div>
  {#each groups as group (group.tier)}
    <section class="mb-10" aria-label={group.tier}>
      <h2 class="mb-4 text-2xl font-semibold">{group.tier} <span class="muted text-sm font-normal">{group.items.length} components</span></h2>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {#each group.items as item (item.id)}
          <a class="panel block text-inherit no-underline transition hover:border-magic-primary focus-visible:border-magic-primary" href={showcaseHref('components', item.id)}>
            <span class="flex items-start justify-between gap-3"><strong class="font-mono break-all">{item.name}</strong><span class="muted shrink-0 text-xs">{item.stories.length} examples</span></span>
            <span class="muted mt-2 block text-sm">{item.description}</span>
          </a>
        {/each}
      </div>
    </section>
  {:else}
    <div class="panel"><h2>No matching components</h2><p class="muted">Try “button”, “field”, or “table”.</p></div>
  {/each}
{/if}
