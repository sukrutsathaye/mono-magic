<script lang="ts">
  import { MagicButton } from '../src/index';
  import type { ShowcaseStory } from './stories';

  /** One live example: a composed Storybook story with a "Show code" toggle. */
  let { story, tall = false }: { story: ShowcaseStory; tall?: boolean } = $props();
  let showCode = $state(false);
  let copied = $state(false);

  async function copy() {
    await navigator.clipboard.writeText(story.snippet);
    copied = true;
    window.setTimeout(() => (copied = false), 1600);
  }
</script>

<section id={story.id} class="panel min-w-0 overflow-hidden p-0" aria-labelledby={`${story.id}-title`}>
  <header class="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 dark:border-slate-700">
    <h3 id={`${story.id}-title`} class="text-base font-semibold">{story.name}</h3>
    <MagicButton label={showCode ? 'Hide code' : 'Show code'} variant="text" size="sm" onclick={() => (showCode = !showCode)} />
  </header>
  <!-- The transform contains fixed-position overlays (dialogs, toasts) inside the stage. -->
  <div class="relative min-w-0 overflow-auto p-5" style:transform="translateZ(0)" style:min-height={tall ? '440px' : '96px'}>
    <svelte:boundary>
      <story.Component {...story.props} />
      {#snippet failed(error)}
        <p role="alert" class="text-sm text-magic-error">This example failed to render: {error instanceof Error ? error.message : String(error)}</p>
      {/snippet}
    </svelte:boundary>
  </div>
  {#if showCode}
    <div class="relative border-t border-slate-200 bg-slate-950 dark:border-slate-700">
      <div class="absolute top-2 right-2"><MagicButton label={copied ? 'Copied' : 'Copy code'} variant="text" size="xs" onclick={copy} /></div>
      <pre class="overflow-x-auto p-5 pr-28 text-xs leading-relaxed text-slate-100"><code>{story.snippet}</code></pre>
    </div>
  {/if}
</section>
