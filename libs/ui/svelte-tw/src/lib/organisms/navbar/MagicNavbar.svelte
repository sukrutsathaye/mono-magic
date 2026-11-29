<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import {
    NAVBAR_THEME_MODES,
    type ColorIntent,
    type MagicThemeMode,
    type NavbarOrganismProps,
  } from '@mono-magic/atomic-design-interfaces';
  import { MagicBadge, MagicButton, MagicProgressIndicator } from '../../atoms';
  import MagicAvatar from '../../molecules/avatar/MagicAvatar.svelte';
  import MagicMenu from '../../molecules/menu/MagicMenu.svelte';
  import MagicSearchBar from '../../molecules/search-bar/MagicSearchBar.svelte';
  import { cn, getColorIntentClasses } from '../../theme';

  /**
   * Props for the `MagicNavbar` responsive application header organism.
   *
   * Composes `MagicBadge`, `MagicButton`, `MagicProgressIndicator`, `MagicAvatar`,
   * `MagicMenu`, and `MagicSearchBar` with custom Svelte 5 `brandSlot` and `actionsSlot` snippets.
   */
  export interface MagicNavbarProps
    extends NavbarOrganismProps,
      Omit<HTMLAttributes<HTMLElement>, 'id' | 'color'> {
    /** Optional Svelte 5 `Snippet` overriding the default logo + `brandTitle` lockup. */
    brandSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` appended to the right-hand utility actions cluster. */
    actionsSlot?: Snippet;
  }

  let {
    id,
    testId = 'magic-navbar',
    ariaLabel = 'Primary navigation',
    class: classProp,
    brandTitle = 'Mono-Magic',
    brandLogo,
    items = [],
    searchable = false,
    searchQuery = $bindable(''),
    searchPlaceholder = 'Search...',
    onSearchChange,
    themeMode = $bindable<MagicThemeMode>('light'),
    onThemeModeChange,
    sticky = false,
    elevated = true,
    onNavigate,
    notificationCount,
    onNotificationClick,
    userName,
    userAvatarSrc,
    userMenuItems = [],
    onUserMenuSelect,
    color = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    brandSlot,
    actionsSlot,
    ...restProps
  }: MagicNavbarProps = $props();

  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));

  function cycleTheme(): void {
    if (disabled) return;
    const idx = NAVBAR_THEME_MODES.indexOf(themeMode);
    const next = NAVBAR_THEME_MODES[(idx + 1) % NAVBAR_THEME_MODES.length];
    themeMode = next;
    onThemeModeChange?.(next);
  }
</script>

<header
  {id}
  aria-label={ariaLabel}
  data-testid={testId}
  data-size={size}
  class={cn(
    'magic-navbar relative flex w-full flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900',
    sticky && 'sticky top-0 z-40',
    elevated && 'shadow-sm',
    classProp as string | undefined,
  )}
  {...restProps}
>
  <div class="flex items-center gap-3">
    {#if brandSlot}
      {@render brandSlot()}
    {:else}
      {#if typeof brandLogo === 'string'}
        <span aria-hidden="true" class="text-lg">{brandLogo}</span>
      {/if}
      <span class="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
        {brandTitle}
      </span>
    {/if}
  </div>

  {#if items.length > 0}
    <nav aria-label="Main links" class="flex flex-wrap items-center gap-1">
      {#each items as item (item.id)}
        {#if item.href && !disabled && !item.disabled}
          <a
            href={item.href}
            aria-current={item.active ? 'page' : undefined}
            data-testid={`${testId}-item-${item.id}`}
            class={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              item.active
                ? colorClasses.soft
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
            )}
            onclick={() => onNavigate?.(item)}
          >
            {#if item.icon}<span aria-hidden="true">{item.icon}</span>{/if}
            <span>{item.label}</span>
            {#if item.badgeCount !== undefined}
              <MagicBadge content={item.badgeCount} {color} size="xs" />
            {/if}
          </a>
        {:else}
          <button
            type="button"
            disabled={disabled || item.disabled}
            aria-current={item.active ? 'page' : undefined}
            data-testid={`${testId}-item-${item.id}`}
            class={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              item.active
                ? colorClasses.soft
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
              (disabled || item.disabled) && 'cursor-not-allowed opacity-45',
            )}
            onclick={() => onNavigate?.(item)}
          >
            {#if item.icon}<span aria-hidden="true">{item.icon}</span>{/if}
            <span>{item.label}</span>
            {#if item.badgeCount !== undefined}
              <MagicBadge content={item.badgeCount} {color} size="xs" />
            {/if}
          </button>
        {/if}
      {/each}
    </nav>
  {/if}

  <div class="flex items-center gap-2.5">
    {#if searchable}
      <div class="w-56">
        <MagicSearchBar
          testId={`${testId}-search`}
          placeholder={searchPlaceholder}
          submitLabel="Go"
          size="sm"
          {disabled}
          bind:query={searchQuery}
          onquerychange={(q) => onSearchChange?.(q)}
          onsearch={(q) => onSearchChange?.(q)}
        />
      </div>
    {/if}

    {#if onThemeModeChange}
      <MagicButton
        label={themeMode === 'dark' ? '🌙' : themeMode === 'system' ? '🖥️' : '☀️'}
        ariaLabel={`Theme: ${themeMode}`}
        variant="outlined"
        size="sm"
        {disabled}
        testId={`${testId}-theme`}
        onclick={cycleTheme}
      />
    {/if}

    {#if notificationCount !== undefined || onNotificationClick}
      <div class="relative inline-flex">
        <MagicButton
          label="🔔"
          ariaLabel="Notifications"
          variant="text"
          size="sm"
          {disabled}
          testId={`${testId}-notifications`}
          onclick={() => onNotificationClick?.()}
        />
        {#if notificationCount && notificationCount > 0}
          <MagicBadge content={notificationCount} color="error" size="xs" />
        {/if}
      </div>
    {/if}

    {#if userMenuItems.length > 0}
      <MagicMenu
        testId={`${testId}-user-menu`}
        items={userMenuItems}
        triggerLabel={userName ?? 'Account'}
        {disabled}
        size="sm"
        onitemclick={(item) => onUserMenuSelect?.(item)}
      />
    {:else if userName || userAvatarSrc}
      <MagicAvatar name={userName} src={userAvatarSrc} size="sm" testId={`${testId}-avatar`} />
    {/if}

    {#if actionsSlot}
      {@render actionsSlot()}
    {/if}
  </div>

  {#if loading}
    <div class="absolute bottom-0 left-0 right-0">
      <MagicProgressIndicator type="bar" mode="indeterminate" size="xs" {color} />
    </div>
  {/if}
</header>
