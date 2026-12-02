<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  AlertSeverity,
  ColorIntent,
  MagicNotificationAction,
  MagicNotificationFilter,
  MagicNotificationItem,
  NotificationFeedOrganismProps,
  TabItem,
} from '@mono-magic/atomic-design-interfaces';
import MagicBadge from '../../atoms/badge/MagicBadge.vue';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicChip from '../../atoms/chip/MagicChip.vue';
import MagicProgressIndicator from '../../atoms/progress-indicator/MagicProgressIndicator.vue';
import MagicAvatar from '../../molecules/avatar/MagicAvatar.vue';
import MagicCard from '../../molecules/card/MagicCard.vue';
import MagicListItem from '../../molecules/list-item/MagicListItem.vue';
import MagicTabs from '../../molecules/tabs/MagicTabs.vue';
import { normalizeMdiIcon } from '../../theme';

export type {
  MagicNotificationAction,
  MagicNotificationFilter,
  MagicNotificationItem,
};

/**
 * Vue 3 / Vuetify 3 props for {@link MagicNotificationFeed}, extending
 * {@link NotificationFeedOrganismProps}.
 */
export type MagicNotificationFeedProps = NotificationFeedOrganismProps;

const SEVERITY_COLOR_MAP: Record<AlertSeverity, ColorIntent> = {
  info: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

const SEVERITY_ICON_MAP: Record<AlertSeverity, string> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
};

function toCssLength(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicNotificationFeedProps>(), {
  ariaLabel: 'Notification feed',
  title: 'Notifications',
  activeFilter: undefined,
  defaultFilter: 'all',
  showFilters: true,
  showMarkAllRead: true,
  showClearAll: false,
  showCategoryChips: true,
  maxHeight: undefined,
  emptyMessage: 'No notifications yet.',
  emptyFilterMessage: 'No notifications match this filter.',
  elevated: true,
  dense: false,
  color: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
});

const emit = defineEmits<{
  /** Emitted when the active filter tab changes (`v-model:activeFilter`). */
  'update:activeFilter': [filter: MagicNotificationFilter];
  /** Emitted when an enabled notification item is clicked. */
  itemClick: [item: MagicNotificationItem];
  /** Emitted when an inline notification action button is clicked. */
  actionClick: [item: MagicNotificationItem, action: MagicNotificationAction];
  /** Emitted when a notification's read state is toggled. */
  markRead: [itemId: string, read: boolean];
  /** Emitted when "Mark all read" is clicked. */
  markAllRead: [];
  /** Emitted when a single notification item is dismissed. */
  dismiss: [itemId: string];
  /** Emitted when "Clear all" is clicked. */
  clearAll: [];
}>();

const internalFilter = ref<MagicNotificationFilter>(
  props.activeFilter ?? props.defaultFilter,
);
watch(
  () => props.activeFilter,
  (next) => {
    if (next !== undefined) {
      internalFilter.value = next;
    }
  },
);

const currentFilter = computed<MagicNotificationFilter>(
  () => props.activeFilter ?? internalFilter.value,
);

const unreadCount = computed(
  () => props.items.filter((item) => !item.read).length,
);
const criticalCount = computed(
  () => props.items.filter((item) => Boolean(item.critical)).length,
);

const filteredItems = computed(() => {
  if (currentFilter.value === 'unread') {
    return props.items.filter((item) => !item.read);
  }
  if (currentFilter.value === 'critical') {
    return props.items.filter((item) => Boolean(item.critical));
  }
  return props.items;
});

const filterTabs = computed<TabItem[]>(() => [
  { id: 'all', label: 'All', badgeCount: props.items.length, disabled: props.disabled },
  { id: 'unread', label: 'Unread', badgeCount: unreadCount.value, disabled: props.disabled },
  { id: 'critical', label: 'Critical', badgeCount: criticalCount.value, disabled: props.disabled },
]);

const listMaxHeight = computed(() => toCssLength(props.maxHeight));

function handleFilterChange(next: MagicNotificationFilter) {
  if (props.disabled) return;
  if (props.activeFilter === undefined) {
    internalFilter.value = next;
  }
  props.onFilterChange?.(next);
  emit('update:activeFilter', next);
}

function handleItemClick(item: MagicNotificationItem) {
  if (props.disabled || item.disabled) return;
  props.onItemClick?.(item);
  emit('itemClick', item);
}

function handleActionClick(
  item: MagicNotificationItem,
  action: MagicNotificationAction,
) {
  if (props.disabled || item.disabled) return;
  props.onActionClick?.(item, action);
  emit('actionClick', item, action);
}

function handleMarkRead(item: MagicNotificationItem) {
  if (props.disabled || item.disabled) return;
  const nextRead = !item.read;
  props.onMarkRead?.(item.id, nextRead);
  emit('markRead', item.id, nextRead);
}

function handleMarkAllRead() {
  if (props.disabled) return;
  props.onMarkAllRead?.();
  emit('markAllRead');
}

function handleDismiss(item: MagicNotificationItem) {
  if (props.disabled || item.disabled) return;
  props.onDismiss?.(item.id);
  emit('dismiss', item.id);
}

function handleClearAll() {
  if (props.disabled) return;
  props.onClearAll?.();
  emit('clearAll');
}

function severityColor(item: MagicNotificationItem): ColorIntent {
  return SEVERITY_COLOR_MAP[item.severity ?? 'info'];
}

function severityIcon(item: MagicNotificationItem): string {
  return item.icon ?? SEVERITY_ICON_MAP[item.severity ?? 'info'];
}
</script>

<template>
  <MagicCard
    v-bind="$attrs"
    :id="id"
    :test-id="testId"
    :aria-label="ariaLabel"
    :appearance="elevated ? 'raised' : 'outlined'"
    :class="['magic-notification-feed', { 'magic-notification-feed--disabled': disabled }]"
  >
    <div :class="['d-flex flex-column pa-2', dense ? 'ga-2' : 'ga-3']" :aria-busy="loading || undefined">
      <MagicProgressIndicator
        v-if="loading"
        type="bar"
        mode="indeterminate"
        :color="color"
        size="xs"
      />

      <div class="d-flex align-center justify-space-between flex-wrap ga-2">
        <div class="d-flex align-center ga-2">
          <MagicBadge
            :content="unreadCount"
            :hidden="unreadCount === 0"
            :color="color"
            size="sm"
            :overlap="false"
          >
            <h2 class="text-h6 font-weight-bold pr-3">{{ title }}</h2>
          </MagicBadge>
        </div>

        <div class="d-flex align-center ga-1">
          <MagicButton
            v-if="showMarkAllRead && unreadCount > 0"
            variant="text"
            :color="color"
            size="xs"
            label="Mark all read"
            :disabled="disabled"
            :test-id="testId ? `${testId}-mark-all-read` : undefined"
            @click="handleMarkAllRead"
          />
          <MagicButton
            v-if="showClearAll && items.length > 0"
            variant="text"
            color="neutral"
            size="xs"
            label="Clear all"
            :disabled="disabled"
            :test-id="testId ? `${testId}-clear-all` : undefined"
            @click="handleClearAll"
          />
          <slot name="headerActions" />
        </div>
      </div>

      <MagicTabs
        v-if="showFilters"
        :items="filterTabs"
        :active-tab-id="currentFilter"
        :color="color"
        :size="dense ? 'sm' : size"
        variant="secondary"
        @change="(tabId) => handleFilterChange(tabId as MagicNotificationFilter)"
      />

      <v-divider />

      <div
        v-if="filteredItems.length === 0"
        :data-testid="testId ? `${testId}-empty` : undefined"
        class="d-flex flex-column align-center justify-center text-center py-6 ga-2"
      >
        <slot name="empty">
          <v-icon :icon="normalizeMdiIcon('notifications_none')" size="28" class="text-medium-emphasis" />
          <span class="text-body-2 text-medium-emphasis">
            {{ items.length === 0 ? emptyMessage : emptyFilterMessage }}
          </span>
        </slot>
      </div>

      <div
        v-else
        :class="['d-flex flex-column', dense ? 'ga-1' : 'ga-2']"
        :style="listMaxHeight ? { maxHeight: listMaxHeight, overflowY: 'auto' } : undefined"
      >
        <div
          v-for="item in filteredItems"
          :key="item.id"
          :class="[
            'magic-notification-feed__item rounded',
            !item.read ? 'magic-notification-feed__item--unread' : '',
          ]"
        >
          <MagicListItem
            :primary-text="item.title"
            :secondary-text="item.message"
            :interactive="!(disabled || item.disabled)"
            :disabled="disabled || Boolean(item.disabled)"
            :dense="dense"
            :size="dense ? 'sm' : size"
            :color="severityColor(item)"
            :test-id="testId ? `${testId}-item-${item.id}` : undefined"
            @click="handleItemClick(item)"
          >
            <template #leading>
              <MagicBadge
                content=""
                :hidden="Boolean(item.read)"
                :color="item.critical ? 'error' : severityColor(item)"
                size="xs"
              >
                <MagicAvatar
                  :src="item.avatarSrc"
                  :initials="item.avatarText"
                  :icon="!item.avatarSrc && !item.avatarText ? severityIcon(item) : undefined"
                  :alt="item.title"
                  :size="dense ? 'sm' : 'md'"
                  :color="severityColor(item)"
                />
              </MagicBadge>
            </template>

            <template #trailing>
              <div class="d-flex align-center ga-1">
                <span class="text-caption text-medium-emphasis mr-1">
                  {{ item.timestamp }}
                </span>
                <MagicButton
                  kind="icon"
                  variant="text"
                  color="neutral"
                  size="xs"
                  :label="!item.read ? 'Mark as read' : 'Mark as unread'"
                  :leading-icon="!item.read ? 'mark_email_read' : 'mark_email_unread'"
                  :aria-label="!item.read ? 'Mark as read' : 'Mark as unread'"
                  :disabled="disabled || Boolean(item.disabled)"
                  :test-id="testId ? `${testId}-toggle-read-${item.id}` : undefined"
                  @click.stop="handleMarkRead(item)"
                />
                <MagicButton
                  kind="icon"
                  variant="text"
                  color="neutral"
                  size="xs"
                  label="Dismiss notification"
                  leading-icon="close"
                  aria-label="Dismiss notification"
                  :disabled="disabled || Boolean(item.disabled)"
                  :test-id="testId ? `${testId}-dismiss-${item.id}` : undefined"
                  @click.stop="handleDismiss(item)"
                />
              </div>
            </template>
          </MagicListItem>

          <div
            v-if="
              (showCategoryChips && item.category) ||
              item.critical ||
              (item.actions && item.actions.length > 0)
            "
            class="d-flex align-center justify-space-between flex-wrap ga-2 px-4 pb-2"
          >
            <div class="d-flex align-center ga-1">
              <MagicChip
                v-if="showCategoryChips && item.category"
                :chips="[{ id: `${item.id}-cat`, label: item.category }]"
                :color="severityColor(item)"
                size="xs"
              />
              <MagicChip
                v-if="item.critical"
                :chips="[{ id: `${item.id}-crit`, label: 'Critical' }]"
                color="error"
                size="xs"
              />
            </div>

            <div v-if="item.actions && item.actions.length > 0" class="d-flex align-center ga-1">
              <MagicButton
                v-for="action in item.actions"
                :key="action.id"
                :label="action.label"
                :variant="action.variant ?? 'outlined'"
                :color="action.color ?? color"
                size="xs"
                :disabled="disabled || Boolean(item.disabled)"
                :test-id="testId ? `${testId}-action-${item.id}-${action.id}` : undefined"
                @click.stop="handleActionClick(item, action)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </MagicCard>
</template>

<style scoped>
.magic-notification-feed {
  width: 100%;
  max-width: 540px;
}

.magic-notification-feed--disabled {
  opacity: 0.65;
}

.magic-notification-feed__item--unread {
  background-color: rgba(var(--v-theme-primary), 0.06);
}
</style>
