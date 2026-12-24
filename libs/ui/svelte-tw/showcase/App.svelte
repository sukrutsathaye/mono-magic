<script lang="ts">
  import { onMount } from 'svelte';
  import { COLOR_INTENT_CLASSES, MagicButton, MagicSearchBar, MagicSlideToggle } from '../src/index';
  import ComponentsView from './ComponentsView.svelte';
  import { parseShowcaseHash, showcaseHref, type Page } from './navigation';
  import { SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT, TIER_ORDER } from './stories';
  /** Markup shown in the theming code sample. */
  const themingSnippet = '<div data-palette="rose-red" data-theme="light">\n  <MagicButton label="Create project" />\n</div>';

  const palettes = ['azure-blue', 'light-theme', 'dark-theme', 'rose-red', 'cyan-orange', 'orange-red', 'magenta-violet', 'emerald-forest', 'midnight-violet', 'nordic-slate', 'amber-copper'];
  const pages = ['Overview', 'Colors', 'Typography', 'Iconography', 'Components'];
  const darkPalettes = new Set(['dark-theme', 'cyan-orange', 'magenta-violet', 'midnight-violet', 'amber-copper']);
  let palette = $state('azure-blue');
  let dark = $state(false);
  let page = $state('Overview');
  let componentId = $state<string | undefined>(undefined);
  const tierCounts = TIER_ORDER.map((tier) => ({ tier, count: SHOWCASE_ENTRIES.filter((entry) => entry.tier === tier).length })).filter((item) => item.count > 0);
  let iconQuery = $state('');
  const icons = [{ name: 'add', glyph: '+' }, { name: 'close', glyph: '×' }, { name: 'check', glyph: '✓' }, { name: 'favorite', glyph: '♥' }, { name: 'star', glyph: '★' }, { name: 'home', glyph: '⌂' }, { name: 'search', glyph: '⌕' }, { name: 'menu', glyph: '☰' }, { name: 'forward', glyph: '→' }, { name: 'back', glyph: '←' }, { name: 'info', glyph: 'ⓘ' }, { name: 'settings', glyph: '⚙' }];
  const filteredIcons = $derived(icons.filter((icon) => icon.name.includes(iconQuery.trim().toLowerCase())));
  const intents = Object.entries(COLOR_INTENT_CLASSES);
  onMount(() => {
    const sync = () => {
      const current = parseShowcaseHash(location.hash);
      page = pages.find((item) => item.toLowerCase() === current.page) ?? 'Overview';
      componentId = current.componentId;
    };
    sync();
    window.addEventListener('hashchange', sync);
    try {
      const stored = JSON.parse(localStorage.getItem('svelte-tw-showcase') ?? 'null');
      if (stored && palettes.includes(stored.palette)) { palette = stored.palette; dark = typeof stored.dark === 'boolean' ? stored.dark : darkPalettes.has(palette); }
    } catch { /* Storage is optional in private or embedded previews. */ }
    return () => window.removeEventListener('hashchange', sync);
  });
  function save() {
    try { localStorage.setItem('svelte-tw-showcase', JSON.stringify({ palette, dark })); } catch { /* Keep preview usable when storage is denied. */ }
  }
</script>

<svelte:head><title>{page} · Magic / Svelte</title><meta name="description" content="Explore every Svelte and Tailwind component, live, across eleven Magic themes." /></svelte:head>

<div data-palette={palette} data-theme={dark ? 'dark' : 'light'} class="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100" style:color-scheme={dark ? 'dark' : 'light'}>
  <a class="skip-link" href="#content" onclick={(event) => { event.preventDefault(); document.getElementById('content')?.focus(); }}>Skip to content</a>
  <header class="border-b border-slate-200 bg-white/95 dark:border-slate-800 dark:bg-slate-900/95">
    <div class="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8">
      <a href={showcaseHref('overview')} class="flex items-center gap-3 no-underline"><span aria-hidden="true" class="grid h-11 w-11 place-items-center rounded-magic bg-magic-primary-soft text-2xl text-magic-primary">✦</span><span><strong class="block text-xl tracking-tight">Magic / Svelte</strong><span class="muted">The component field guide</span></span></a>
      <div class="flex flex-wrap items-center gap-4">
        <label class="text-sm font-medium">Theme <select class="ml-2 max-w-48 rounded-magic border border-slate-300 bg-transparent p-2 dark:border-slate-600" value={palette} onchange={(event) => { palette = event.currentTarget.value; dark = darkPalettes.has(palette); save(); }}>{#each palettes as name (name)}<option value={name}>{name}</option>{/each}</select></label>
        <MagicSlideToggle label="Dark surfaces" checked={dark} onchange={(value) => { dark = value; save(); }} />
      </div>
    </div>
  </header>
  <div class="mx-auto grid max-w-[1500px] lg:grid-cols-[220px_minmax(0,1fr)]">
    <nav aria-label="Showcase sections" class="border-b border-slate-200 p-4 lg:border-r lg:border-b-0 lg:p-6 dark:border-slate-800">
      <div class="flex gap-2 overflow-x-auto lg:sticky lg:top-6 lg:flex-col">
        {#each pages as item (item)}<a href={showcaseHref(item.toLowerCase() as Page)} aria-current={page === item ? 'page' : undefined} class={`shrink-0 rounded-magic px-4 py-3 text-sm font-medium ${page === item ? 'bg-magic-primary-soft text-magic-primary' : 'hover:bg-slate-200 dark:hover:bg-slate-800'}`}>{item}</a>{/each}
        <p class="muted mt-6 hidden border-t border-slate-200 pt-4 lg:block dark:border-slate-800">Svelte 5 · Tailwind v4<br />{SHOWCASE_ENTRIES.length} components / {SHOWCASE_EXAMPLE_COUNT} examples / {palettes.length} themes<br />Local, interactive examples</p>
      </div>
    </nav>
    <main id="content" tabindex="-1" class="min-w-0 px-5 py-10 sm:px-8 lg:p-12">
      <p class="mb-3 text-xs font-bold tracking-[0.2em] text-magic-primary">MAGIC DESIGN SYSTEM / {page.toUpperCase()}</p>
      <h1 class="mb-4 text-4xl font-semibold tracking-tight sm:text-5xl">{page === 'Overview' ? 'Small pieces. Remarkable products.' : page}</h1>
      <p class="muted mb-10 max-w-2xl text-base">{page === 'Overview' ? 'A living workspace for accessible interfaces. Explore the foundations, switch perspectives, and put every component through its paces.' : `Explore ${page.toLowerCase()} in the ${palette} palette. Every live example uses this library’s own components and tokens.`}</p>
      {#if page === 'Overview'}
        <section class="panel mb-6 overflow-hidden bg-magic-primary-soft">
          <span class="tag">BUILT TO COMPOSE</span><h2 class="mt-6 max-w-xl text-3xl font-semibold">One system. Eleven expressions.</h2><p class="my-5 max-w-xl">Theme-owned color roles, typography and shape meet typed Svelte components. Nothing here is exported with the production library.</p>
          <div class="flex flex-wrap gap-3"><MagicButton label="Explore components" onclick={() => location.hash = showcaseHref('components')} /><MagicButton label="Inspect color roles" variant="outlined" onclick={() => location.hash = showcaseHref('colors')} /></div>
        </section>
        <dl class="grid gap-5 sm:grid-cols-3">{#each [{ label: 'Components', value: SHOWCASE_ENTRIES.length }, { label: 'Live examples', value: SHOWCASE_EXAMPLE_COUNT }, { label: 'Themes', value: palettes.length }] as stat (stat.label)}<div class="panel"><dt class="muted">{stat.label}</dt><dd class="mt-1 text-4xl font-semibold text-magic-primary">{stat.value}</dd></div>{/each}</dl>
        <p class="muted mt-4">{tierCounts.map((item) => `${item.count} ${item.tier.toLowerCase()}`).join(' · ')}</p>
        <section class="mt-6" aria-label="Themes"><h2 class="mb-4 text-xl font-semibold">Themes</h2><div class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{#each palettes as name (name)}<button type="button" data-palette={name} data-theme={darkPalettes.has(name) ? 'dark' : 'light'} aria-pressed={palette === name} class={`panel cursor-pointer p-3 text-left text-sm font-medium text-slate-900 dark:text-slate-100 ${palette === name ? 'border-magic-primary ring-2 ring-magic-primary' : ''}`} onclick={() => { palette = name; dark = darkPalettes.has(name); save(); }}><span class="mb-2 grid h-7 grid-cols-3 overflow-hidden rounded-md" aria-hidden="true"><span class="bg-magic-primary"></span><span class="bg-magic-secondary"></span><span class="bg-magic-tertiary"></span></span>{name}</button>{/each}</div></section>
        <section class="panel mt-6"><h2 class="text-xl font-semibold">A practical preview</h2><p class="muted mt-2">Choose a palette in the header. Dark surfaces can be previewed independently; palettes retain their own color definitions. Font families use installed system fallbacks—no network requests are required.</p><pre class="mt-5 overflow-auto text-sm"><code>{themingSnippet}</code></pre></section>
      {:else if page === 'Colors'}
        <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{#each intents as [intent, classes] (intent)}<section class="panel"><h2 class="mb-4 text-lg font-semibold capitalize">{intent}</h2><div class="space-y-3"><div class={`rounded-magic p-5 ${classes.solid}`}>Solid / hover</div><div class={`rounded-magic p-5 ${classes.soft}`}>Soft container</div><div class={`rounded-magic p-5 ${classes.outline}`}>Outline</div></div><code class="mt-4 block break-all text-xs">--color-magic-{intent}<br />--color-magic-{intent}-hover<br />--color-magic-{intent}-soft</code></section>{/each}</div>
        <p class="muted mt-6">These are the library’s actual intent pairings, not a contrast certification. Verify foreground/background contrast for your product and chosen palette.</p>
      {:else if page === 'Typography'}
        <section class="panel space-y-6"><p class="muted">Display: --font-magic-display · Body: --font-magic-body · Shape: --radius-magic</p>{#each [{ label: 'Display / 48', size: '3rem' }, { label: 'Headline / 36', size: '2.25rem' }, { label: 'Title / 24', size: '1.5rem' }] as type (type.label)}<div class="border-b border-slate-200 pb-5 dark:border-slate-700"><span class="muted">{type.label}</span><p style:font-family="var(--font-magic-display)" style:font-size={type.size} class="mt-2 leading-tight">Make room for good ideas.</p></div>{/each}<p class="text-base leading-7">Body / 16 — Clear hierarchy helps people find their next step. Keep labels concise, line lengths comfortable and important actions easy to recognize.</p><p class="text-sm">Label / 14 — Project settings</p><p class="text-xs">Caption / 12 — Updated a moment ago</p><div class="rounded-magic border border-magic-primary p-5">Theme radius specimen</div></section>
      {:else if page === 'Iconography'}
        <section class="panel mb-6"><h2 class="text-xl font-semibold">Literal glyphs, meaningful labels</h2><p class="muted mt-2">This Svelte library accepts icon strings; it does not export MagicIcon or load a Material Icons font. These offline glyphs match that API. The theme’s --magic-icon-font token is advisory; ligatures require a separately loaded font.</p><div class="mt-5 flex flex-wrap gap-3"><MagicButton label="New project" leadingIcon="+" /><MagicButton kind="icon" leadingIcon="⚙" ariaLabel="Workspace settings" variant="outlined" /></div></section>
        <MagicSearchBar id="icon-search" ariaLabel="Search icons" placeholder="Search icon names…" bind:query={iconQuery} />
        <div class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">{#each filteredIcons as icon (icon)}<div class="panel text-center"><span class="block text-3xl text-magic-primary" aria-hidden="true">{icon.glyph}</span><code class="mt-3 block text-xs">{icon.name}</code></div>{:else}<p class="panel col-span-full" role="status">No matching icons. Try “star” or “home”.</p>{/each}</div>
      {:else}
        <ComponentsView {componentId} />
      {/if}
      <footer class="muted mt-12 border-t border-slate-200 pt-5 dark:border-slate-800">Magic / Svelte · A standalone design-system showcase · Built from the public component exports</footer>
    </main>
  </div>
</div>
