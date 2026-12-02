<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type {
    AlertSeverity,
    ColorIntent,
    MagicNotificationAction,
    MagicNotificationFilter,
    MagicNotificationItem,
    NotificationFeedOrganismProps,
    TabItem,
  } from '@mono-magic/atomic-design-interfaces';
  import {
    MagicBadge,
    MagicButton,
    MagicChip,
    MagicProgressIndicator,
  } from '../../atoms';
  import MagicAvatar from '../../molecules/avatar/MagicAvatar.svelte';
  import MagicCard from '../../molecules/card/MagicCard.svelte';
  import MagicListItem from '../../molecules/list-item/MagicListItem.svelte';
  import MagicTabs from '../../molecules/tabs/MagicTabs.svelte';
  import { cn } from '../../theme';

  export type {
    MagicNotificationAction,
    MagicNotificationFilter,
    MagicNotificationItem,
  };

  /**
   * Props for the `MagicNotificationFeed` Svelte 5 organism component, extending
   * {@link NotificationFeedOrganismProps} with Svelte 5 `Snippet` slots
   * (`headerActionsSlot`, `emptySlot`) and native `<div>` attributes.
   */
  export interface MagicNotificationFeedProps
    extends NotificationFeedOrganismProps,
      Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'color' | 'title'> {
    /** Optional Svelte 5 `Snippet` rendered alongside header actions. */
    headerActionsSlot?: Snippet;
    /** Optional Svelte 5 `Snippet` overriding default empty states. */
    emptySlot?: Snippet;
  }

  const SEVERITY_COLOR_MAP: Record<AlertSeverity, ColorIntent> = {
    info: 'primary',
    success: 'success',
    warning: 'warning',
    error: 'error',
  };

  const SEVERITY_ICON_MAP: Record<AlertSeverity, string> = {
    info: 'ℹ️',
    success: '✓',
    warning: '⚠️',
    error: '⛔',
  };

  function toCssLength(value: number | string | undefined): string | undefined {
    if (value === undefined) return undefined;
    return typeof value === 'number' ? `${value}px` : value;
  }

  let {
    id,
    testId = 'magic-notification-feed',
    ariaLabel = 'Notification feed',
    class: classProp,
    title = 'Notifications',
    items = [],
    activeFilter = $bindable<MagicNotificationFilter | undefined>(undefined),
    defaultFilter = 'all',
    showFilters = true,
    showMarkAllRead = true,
    showClearAll = false,
    showCategoryChips = true,
    maxHeight,
    emptyMessage = 'No notifications yet.',
    emptyFilterMessage = 'No notifications match this filter.',
    elevated = true,
    dense = false,
    color = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    onFilterChange,
    onItemClick,
    onActionClick,
    onMarkRead,
    onMarkAllRead,
    onDismiss,
    onClearAll,
    headerActionsSlot,
    emptySlot,
    ...restProps
  }: MagicNotificationFeedProps = $props();

  let internalFilter = $state<MagicNotificationFilter>(defaultFilter);

  const currentFilter = $derived<MagicNotificationFilter>(
    activeFilter !== undefined ? activeFilter : internalFilter,
  );
  const unreadCount = $derived(items.filter((i) => !i.read).length);
  const criticalCount = $derived(
    items.filter((i) => Boolean(i.critical)).length,
  );

  const filteredItems = $derived(
    currentFilter === 'unread'
      ? items.filter((i) => !i.read)
      : currentFilter === 'critical'
        ? items.filter((i) => Boolean(i.critical))
        : items,
  );

  const filterTabs = $derived<TabItem[]>([
    { id: 'all', label: 'All', badgeCount: items.length, disabled },
    { id: 'unread', label: 'Unread', badgeCount: unreadCount, disabled },
    { id: 'critical', label: 'Critical', badgeCount: criticalCount, disabled },
  ]);

  const listMaxHeight = $derived(toCssLength(maxHeight));

  function handleFilterChange(next: MagicNotificationFilter) {
    if (disabled) return;
    if (activeFilter === undefined) {
      internalFilter = next;
    } else {
      activeFilter = next;
    }
    onFilterChange?.(next);
  }

  function severityColor(item: MagicNotificationItem): ColorIntent {
    return SEVERITY_COLOR_MAP[item.severity ?? 'info'];
  }

  function severityIcon(item: MagicNotificationItem): string {
    return item.icon ?? SEVERITY_ICON_MAP[item.severity ?? 'info'];
  }
</script>

<MagicCard
  {id}
  {testId}
  {ariaLabel}
  appearance={elevated ? 'raised' : 'outlined'}
  class={cn(
    'magic-notification-feed w-full max-w-xl',
    disabled && 'opacity-65',
    classProp,
  )}
  {...restProps}
>
  <div
    class={cn('flex flex-col', dense ? 'gap-2' : 'gap-3')}
    aria-busy={loading || undefined}
  >
    {#if loading}
      <MagicProgressIndicator
        type="bar"
        mode="indeterminate"
        {color}
        size="xs"
      />
    {/if}

    <div class="flex flex-wrap items-center justify-between gap-2">
      <MagicBadge
        content={unreadCount}
        hidden={unreadCount === 0}
        {color}
        size="sm"
        overlap={false}
      >
        <h2 class="pr-3 text-lg font-bold text-slate-900 dark:text-slate-100">
          {title}
        </h2>
      </MagicBadge>

      <div class="flex items-center gap-1">
        {#if showMarkAllRead && unreadCount > 0}
          <MagicButton
            variant="text"
            {color}
            size="xs"
            label="Mark all read"
            {disabled}
            testId={`${testId}-mark-all-read`}
            onclick={() => {
              if (!disabled) onMarkAllRead?.();
            }}
          />
        {/if}
        {#if showClearAll && items.length > 0}
          <MagicButton
            variant="text"
            color="neutral"
            size="xs"
            label="Clear all"
            {disabled}
            testId={`${testId}-clear-all`}
            onclick={() => {
              if (!disabled) onClearAll?.();
            }}
          />
        {/if}
        {#if headerActionsSlot}
          {@render headerActionsSlot()}
        {/if}
      </div>
    </div>

    {#if showFilters}
      <MagicTabs
        items={filterTabs}
        activeTabId={currentFilter}
        {color}
        size={dense ? 'sm' : size}
        variant="secondary"
        ontabchange={(tabId) =>
          handleFilterChange(tabId as MagicNotificationFilter)}
      />
    {/if}

    <div class="h-px w-full bg-slate-200 dark:bg-slate-800"></div>

    {#if filteredItems.length === 0}
      {#if emptySlot}
        {@render emptySlot()}
      {:else}
        <div
          data-testid={`${testId}-empty`}
          class="flex flex-col items-center justify-center gap-2 py-8 text-center text-sm text-slate-500 dark:text-slate-400"
        >
          <span class="text-2xl" aria-hidden="true">🔔</span>
          <span>{items.length === 0 ? emptyMessage : emptyFilterMessage}</span>
        </div>
      {/if}
    {:else}
      <div
        class={cn('flex flex-col', dense ? 'gap-1' : 'gap-2')}
        style:max-height={listMaxHeight}
        style:overflow-y={listMaxHeight ? 'auto' : undefined}
      >
        {#each filteredItems as item (item.id)}
          {@const itemDisabled = disabled || Boolean(item.disabled)}
          {@const sevColor = severityColor(item)}
          {@const isUnread = !item.read}
          <div
            class={cn(
              'rounded-lg',
              isUnread && 'bg-blue-50/60 dark:bg-blue-950/30',
            )}
          >
            <MagicListItem
              primaryText={item.title}
              secondaryText={item.message}
              interactive={!itemDisabled && Boolean(onItemClick)}
              disabled={itemDisabled}
              {dense}
              size={dense ? 'sm' : size}
              color={sevColor}
              testId={`${testId}-item-${item.id}`}
              onclick={() => {
                if (!itemDisabled) onItemClick?.(item);
              }}
            >
              {#snippet leadingSlot()}
                <MagicBadge
                  content=""
                  hidden={!isUnread}
                  color={item.critical ? 'error' : sevColor}
                  size="xs"
                >
                  <MagicAvatar
                    src={item.avatarSrc}
                    initials={item.avatarText}
                    icon={!item.avatarSrc && !item.avatarText
                      ? severityIcon(item)
                      : undefined}
                    alt={item.title}
                    size={dense ? 'sm' : 'md'}
                    color={sevColor}
                  />
                </MagicBadge>
              {/snippet}

              {#snippet trailingSlot()}
                <div class="flex items-center gap-1">
                  <span class="mr-1 text-xs text-slate-500 dark:text-slate-400">
                    {item.timestamp}
                  </span>
                  {#if onMarkRead}
                    <MagicButton
                      kind="icon"
                      variant="text"
                      color="neutral"
                      size="xs"
                      label={isUnread ? 'Mark as read' : 'Mark as unread'}
                      leadingIcon={isUnread ? '✓' : '●'}
                      ariaLabel={isUnread ? 'Mark as read' : 'Mark as unread'}
                      disabled={itemDisabled}
                      testId={`${testId}-toggle-read-${item.id}`}
                      onclick={(e) => {
                        e.stopPropagation();
                        if (!itemDisabled) onMarkRead(item.id, isUnread);
                      }}
                    />
                  {/if}
                  {#if onDismiss}
                    <MagicButton
                      kind="icon"
                      variant="text"
                      color="neutral"
                      size="xs"
                      label="Dismiss notification"
                      leadingIcon="✕"
                      ariaLabel="Dismiss notification"
                      disabled={itemDisabled}
                      testId={`${testId}-dismiss-${item.id}`}
                      onclick={(e) => {
                        e.stopPropagation();
                        if (!itemDisabled) onDismiss(item.id);
                      }}
                    />
                  {/if}
                </div>
              {/snippet}
            </MagicListItem>

            {#if (showCategoryChips && item.category) || item.critical || (item.actions && item.actions.length > 0)}
              <div
                class="flex flex-wrap items-center justify-between gap-2 px-4 pb-2"
              >
                <div class="flex items-center gap-1.5">
                  {#if showCategoryChips && item.category}
                    <MagicChip
                      chips={[{ id: `${item.id}-cat`, label: item.category }]}
                      color={sevColor}
                      size="xs"
                    />
                  {/if}
                  {#if item.critical}
                    <MagicChip
                      chips={[{ id: `${item.id}-crit`, label: 'Critical' }]}
                      color="error"
                      size="xs"
                    />
                  {/if}
                </div>

                {#if item.actions && item.actions.length > 0}
                  <div class="flex items-center gap-1.5">
                    {#each item.actions as action (action.id)}
                      <MagicButton
                        label={action.label}
                        variant={action.variant ?? 'outlined'}
                        color={action.color ?? color}
                        size="xs"
                        disabled={itemDisabled}
                        testId={`${testId}-action-${item.id}-${action.id}`}
                        onclick={(e) => {
                          e.stopPropagation();
                          if (!itemDisabled) onActionClick?.(item, action);
                        }}
                      />
                    {/each}
                  </div>
                {/if}
              </div>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </div>
</MagicCard>
