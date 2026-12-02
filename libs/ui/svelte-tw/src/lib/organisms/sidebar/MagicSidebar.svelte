<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AccordionItem,
    ColorIntent,
    MagicSidebarGroup,
    MagicSidebarItem,
    MagicSidebarPosition,
    MagicSidebarVariant,
    SidebarOrganismProps,
  } from '@mono-magic/atomic-design-interfaces';
  import {
    MagicBadge,
    MagicButton,
    MagicProgressIndicator,
    MagicToolTip,
  } from '../../atoms';
  import MagicAccordion from '../../molecules/accordion/MagicAccordion.svelte';
  import MagicListItem from '../../molecules/list-item/MagicListItem.svelte';
  import { cn, getColorIntentClasses } from '../../theme';

  export type {
    MagicSidebarGroup,
    MagicSidebarItem,
    MagicSidebarPosition,
    MagicSidebarVariant,
  };

  /**
   * Props for the `MagicSidebar` Svelte 5 organism component, extending
   * {@link SidebarOrganismProps} with Svelte 5 `Snippet` slots (`headerLogoSlot`,
   * `footerSlot`) and native `<nav>` attributes.
   */
  export interface MagicSidebarProps
    extends SidebarOrganismProps,
      Omit<HTMLAttributes<HTMLElement>, 'id' | 'color' | 'onselect'> {
    /** Optional Svelte 5 `Snippet` overriding `headerLogo`. */
    headerLogoSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` overriding `footerContent`. */
    footerSlot?: Snippet;
  }

  interface FlattenedSidebarEntry {
    readonly item: MagicSidebarItem;
    readonly depth: number;
    readonly key: string;
  }

  const MAX_NESTING_DEPTH = 4;

  function toCssLength(value: number | string): string {
    return typeof value === 'number' ? `${value}px` : value;
  }

  function flattenSidebarItems(
    list: readonly MagicSidebarItem[],
    depth = 0,
    visited = new Set<string>(),
    pathPrefix = '',
  ): readonly FlattenedSidebarEntry[] {
    if (depth > MAX_NESTING_DEPTH) {
      return [];
    }
    const result: FlattenedSidebarEntry[] = [];
    for (const item of list) {
      if (visited.has(item.id)) {
        continue;
      }
      const nextVisited = new Set(visited);
      nextVisited.add(item.id);
      const key = pathPrefix ? `${pathPrefix}/${item.id}` : item.id;
      result.push({ item, depth, key });
      if (item.children && item.children.length > 0 && depth < MAX_NESTING_DEPTH) {
        result.push(
          ...flattenSidebarItems(item.children, depth + 1, nextVisited, key),
        );
      }
    }
    return result;
  }

  let {
    id,
    testId = 'magic-sidebar',
    ariaLabel = 'Sidebar navigation',
    class: classProp,
    variant = 'persistent',
    position = 'left',
    open = $bindable<boolean | undefined>(undefined),
    collapsed = $bindable<boolean | undefined>(undefined),
    defaultCollapsed,
    width = 260,
    collapsedWidth = 72,
    headerTitle,
    headerSubtitle,
    headerLogo,
    footerContent,
    items = [],
    groups = [],
    activeItemId,
    expandedGroupIds = $bindable<readonly string[] | undefined>(undefined),
    showCollapseToggle = false,
    disablePortal = false,
    color = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    onOpenChange,
    onCollapsedChange,
    onSelect,
    onExpandedGroupsChange,
    headerLogoSlot,
    footerSlot,
    ...restProps
  }: MagicSidebarProps = $props();

  let internalOpen = $state<boolean>(variant !== 'modal');
  let internalCollapsed = $state<boolean>(defaultCollapsed ?? variant === 'mini');
  let internalExpandedGroups = $state<string[]>(
    groups
      .filter((g) => g.collapsible && g.defaultExpanded !== false)
      .map((g) => g.id),
  );

  const isOpen = $derived(open !== undefined ? open : internalOpen);
  const isCollapsed = $derived(
    collapsed !== undefined ? collapsed : internalCollapsed,
  );
  const effectiveCollapsed = $derived(variant !== 'modal' && isCollapsed);
  const resolvedWidth = $derived(
    effectiveCollapsed ? toCssLength(collapsedWidth) : toCssLength(width),
  );
  const flattenedTopItems = $derived(flattenSidebarItems(items));
  const colorClasses = $derived(getColorIntentClasses(color as ColorIntent));

  const showHeader = $derived(
    Boolean(headerTitle) ||
      Boolean(headerSubtitle) ||
      Boolean(headerLogo) ||
      Boolean(headerLogoSlot) ||
      showCollapseToggle ||
      variant === 'modal',
  );

  function isItemActive(item: MagicSidebarItem): boolean {
    return activeItemId !== undefined
      ? item.id === activeItemId
      : Boolean(item.active);
  }

  function setOpen(next: boolean) {
    if (open === undefined) {
      internalOpen = next;
    } else {
      open = next;
    }
    onOpenChange?.(next);
  }

  function handleSelectItem(item: MagicSidebarItem) {
    if (disabled || item.disabled) return;
    onSelect?.(item);
    if (variant === 'modal') {
      setOpen(false);
    }
  }

  function handleToggleCollapse() {
    if (disabled) return;
    const next = !isCollapsed;
    if (collapsed === undefined) {
      internalCollapsed = next;
    } else {
      collapsed = next;
    }
    onCollapsedChange?.(next);
  }

  function handleCloseModal() {
    if (disabled) return;
    setOpen(false);
  }

  function isGroupExpanded(groupId: string): boolean {
    const current =
      expandedGroupIds !== undefined ? expandedGroupIds : internalExpandedGroups;
    return current.includes(groupId);
  }

  function handleGroupToggle(groupId: string, nextExpanded: readonly string[]) {
    const expandedNow = nextExpanded.includes(groupId);
    const current =
      expandedGroupIds !== undefined
        ? [...expandedGroupIds]
        : [...internalExpandedGroups];
    const updated = expandedNow
      ? Array.from(new Set([...current, groupId]))
      : current.filter((gid) => gid !== groupId);
    if (expandedGroupIds === undefined) {
      internalExpandedGroups = updated;
    } else {
      expandedGroupIds = updated;
    }
    onExpandedGroupsChange?.(updated);
  }

  function groupAccordionItems(group: MagicSidebarGroup): AccordionItem[] {
    return [
      {
        id: group.id,
        title: group.title ?? group.id,
        icon: group.icon,
        disabled,
      },
    ];
  }
</script>

{#if isOpen}
  <div
    data-testid={variant === 'modal' && disablePortal
      ? `${testId}-modal-inline`
      : undefined}
    class={cn(
      'magic-sidebar-host',
      variant === 'modal' &&
        'relative flex min-h-80 w-full overflow-hidden rounded-lg',
      variant === 'modal' && position === 'right' && 'justify-end',
    )}
  >
    {#if variant === 'modal'}
      <button
        type="button"
        aria-label="Close sidebar backdrop"
        class="absolute inset-0 cursor-pointer border-0 bg-black/35"
        onclick={handleCloseModal}
      ></button>
    {/if}

    <nav
      {id}
      data-testid={testId}
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      style:width={resolvedWidth}
      style:min-width={resolvedWidth}
      class={cn(
        'magic-sidebar relative z-10 flex max-w-full flex-col overflow-hidden bg-white text-slate-900 transition-all dark:bg-slate-900 dark:text-slate-100',
        position === 'left'
          ? 'border-r border-slate-200 dark:border-slate-800'
          : 'border-l border-slate-200 dark:border-slate-800',
        disabled && 'opacity-65',
        classProp,
      )}
      {...restProps}
    >
      {#if loading}
        <MagicProgressIndicator
          type="bar"
          mode="indeterminate"
          {color}
          size="xs"
        />
      {/if}

      {#if showHeader}
        <div
          class={cn(
            'flex items-center gap-2 border-b border-slate-200 px-3 py-3 dark:border-slate-800',
            effectiveCollapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <div class="flex min-w-0 items-center gap-2">
            {#if headerLogoSlot}
              {@render headerLogoSlot()}
            {:else if typeof headerLogo === 'string'}
              <span class={cn('text-lg', colorClasses.text)} aria-hidden="true">
                {headerLogo}
              </span>
            {/if}

            {#if !effectiveCollapsed && (headerTitle || headerSubtitle)}
              <div class="min-w-0">
                {#if headerTitle}
                  <div class="truncate text-sm font-bold">{headerTitle}</div>
                {/if}
                {#if headerSubtitle}
                  <div class="truncate text-xs text-slate-500 dark:text-slate-400">
                    {headerSubtitle}
                  </div>
                {/if}
              </div>
            {/if}
          </div>

          {#if showCollapseToggle && variant !== 'modal'}
            <MagicButton
              kind="icon"
              variant="text"
              color="neutral"
              size="sm"
              label={effectiveCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              leadingIcon={effectiveCollapsed ? '›' : '‹'}
              ariaLabel={effectiveCollapsed
                ? 'Expand sidebar'
                : 'Collapse sidebar'}
              {disabled}
              testId={`${testId}-collapse-toggle`}
              onclick={handleToggleCollapse}
            />
          {/if}

          {#if variant === 'modal'}
            <MagicButton
              kind="icon"
              variant="text"
              color="neutral"
              size="sm"
              label="Close sidebar"
              leadingIcon="✕"
              ariaLabel="Close sidebar"
              {disabled}
              testId={`${testId}-close`}
              onclick={handleCloseModal}
            />
          {/if}
        </div>
      {/if}

      <div class="flex-1 space-y-1 overflow-y-auto p-2">
        {#each flattenedTopItems as entry (entry.key)}
          {#if effectiveCollapsed}
            <div class="flex justify-center py-1">
              <MagicToolTip
                message={entry.item.tooltip ?? entry.item.label}
                position={position === 'left' ? 'right' : 'left'}
              >
                {#if entry.item.badgeCount && entry.item.badgeCount > 0}
                  <MagicBadge
                    content={entry.item.badgeCount}
                    color={entry.item.badgeColor ?? color}
                    size="xs"
                  >
                    <MagicButton
                      kind="icon"
                      variant={isItemActive(entry.item) ? 'tonal' : 'text'}
                      color={isItemActive(entry.item) ? color : 'neutral'}
                      {size}
                      label={entry.item.label}
                      leadingIcon={entry.item.icon ?? '•'}
                      ariaLabel={entry.item.label}
                      disabled={disabled || Boolean(entry.item.disabled)}
                      testId={`${testId}-item-${entry.item.id}`}
                      onclick={() => handleSelectItem(entry.item)}
                    />
                  </MagicBadge>
                {:else}
                  <MagicButton
                    kind="icon"
                    variant={isItemActive(entry.item) ? 'tonal' : 'text'}
                    color={isItemActive(entry.item) ? color : 'neutral'}
                    {size}
                    label={entry.item.label}
                    leadingIcon={entry.item.icon ?? '•'}
                    ariaLabel={entry.item.label}
                    disabled={disabled || Boolean(entry.item.disabled)}
                    testId={`${testId}-item-${entry.item.id}`}
                    onclick={() => handleSelectItem(entry.item)}
                  />
                {/if}
              </MagicToolTip>
            </div>
          {:else}
            <div style:padding-left={`${entry.depth * 16}px`}>
              <MagicListItem
                primaryText={entry.item.label}
                leadingIcon={entry.item.icon}
                trailingBadge={entry.item.badgeCount && entry.item.badgeCount > 0
                  ? entry.item.badgeCount
                  : undefined}
                selected={isItemActive(entry.item)}
                selectable
                interactive={!(disabled || entry.item.disabled)}
                disabled={disabled || Boolean(entry.item.disabled)}
                {color}
                {size}
                testId={`${testId}-item-${entry.item.id}`}
                onclick={() => handleSelectItem(entry.item)}
              />
            </div>
          {/if}
        {/each}

        {#each groups as group (group.id)}
          {@const groupEntries = flattenSidebarItems(group.items)}
          {#if effectiveCollapsed}
            <div class="border-t border-slate-200 pt-1 dark:border-slate-800">
              {#each groupEntries as entry (entry.key)}
                <div class="flex justify-center py-1">
                  <MagicToolTip
                    message={entry.item.tooltip ?? entry.item.label}
                    position={position === 'left' ? 'right' : 'left'}
                  >
                    <MagicButton
                      kind="icon"
                      variant={isItemActive(entry.item) ? 'tonal' : 'text'}
                      color={isItemActive(entry.item) ? color : 'neutral'}
                      {size}
                      label={entry.item.label}
                      leadingIcon={entry.item.icon ?? '•'}
                      ariaLabel={entry.item.label}
                      disabled={disabled || Boolean(entry.item.disabled)}
                      testId={`${testId}-item-${entry.item.id}`}
                      onclick={() => handleSelectItem(entry.item)}
                    />
                  </MagicToolTip>
                </div>
              {/each}
            </div>
          {:else if group.collapsible}
            <div class="py-1">
              <MagicAccordion
                items={groupAccordionItems(group)}
                multiple
                appearance="outlined"
                {size}
                expandedIds={isGroupExpanded(group.id) ? [group.id] : []}
                onexpandedchange={(next) => handleGroupToggle(group.id, next)}
              >
                {#snippet panelSlot()}
                  <div class="space-y-1">
                    {#each groupEntries as entry (entry.key)}
                      <div style:padding-left={`${entry.depth * 16}px`}>
                        <MagicListItem
                          primaryText={entry.item.label}
                          leadingIcon={entry.item.icon}
                          trailingBadge={entry.item.badgeCount &&
                          entry.item.badgeCount > 0
                            ? entry.item.badgeCount
                            : undefined}
                          selected={isItemActive(entry.item)}
                          selectable
                          interactive={!(disabled || entry.item.disabled)}
                          disabled={disabled || Boolean(entry.item.disabled)}
                          {color}
                          {size}
                          testId={`${testId}-item-${entry.item.id}`}
                          onclick={() => handleSelectItem(entry.item)}
                        />
                      </div>
                    {/each}
                  </div>
                {/snippet}
              </MagicAccordion>
            </div>
          {:else}
            <div class="py-2">
              {#if group.title}
                <div
                  class="flex items-center gap-1.5 px-3 pb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400"
                >
                  {#if group.icon}
                    <span aria-hidden="true">{group.icon}</span>
                  {/if}
                  <span>{group.title}</span>
                </div>
              {/if}
              <div class="space-y-1">
                {#each groupEntries as entry (entry.key)}
                  <div style:padding-left={`${entry.depth * 16}px`}>
                    <MagicListItem
                      primaryText={entry.item.label}
                      leadingIcon={entry.item.icon}
                      trailingBadge={entry.item.badgeCount &&
                      entry.item.badgeCount > 0
                        ? entry.item.badgeCount
                        : undefined}
                      selected={isItemActive(entry.item)}
                      selectable
                      interactive={!(disabled || entry.item.disabled)}
                      disabled={disabled || Boolean(entry.item.disabled)}
                      {color}
                      {size}
                      testId={`${testId}-item-${entry.item.id}`}
                      onclick={() => handleSelectItem(entry.item)}
                    />
                  </div>
                {/each}
              </div>
            </div>
          {/if}
        {/each}
      </div>

      {#if !effectiveCollapsed && (footerSlot || footerContent)}
        <div class="border-t border-slate-200 px-3 py-2.5 text-xs dark:border-slate-800">
          {#if footerSlot}
            {@render footerSlot()}
          {:else}
            <span>{footerContent}</span>
          {/if}
        </div>
      {/if}
    </nav>
  </div>
{/if}
