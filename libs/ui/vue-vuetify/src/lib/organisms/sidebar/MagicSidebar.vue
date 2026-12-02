<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  AccordionItem,
  MagicSidebarGroup,
  MagicSidebarItem,
  MagicSidebarPosition,
  MagicSidebarVariant,
  SidebarOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import MagicBadge from '../../atoms/badge/MagicBadge.vue';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicProgressIndicator from '../../atoms/progress-indicator/MagicProgressIndicator.vue';
import MagicToolTip from '../../atoms/tool-tip/MagicToolTip.vue';
import MagicAccordion from '../../molecules/accordion/MagicAccordion.vue';
import MagicListItem from '../../molecules/list-item/MagicListItem.vue';
import { mapColorIntentToVuetify, normalizeMdiIcon } from '../../theme';

export type {
  MagicSidebarGroup,
  MagicSidebarItem,
  MagicSidebarPosition,
  MagicSidebarVariant,
};

/**
 * Vue 3 / Vuetify 3 props for {@link MagicSidebar}, extending {@link SidebarOrganismProps}.
 */
export type MagicSidebarProps = SidebarOrganismProps;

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
  items: readonly MagicSidebarItem[],
  depth = 0,
  visited = new Set<string>(),
  pathPrefix = '',
): readonly FlattenedSidebarEntry[] {
  if (depth > MAX_NESTING_DEPTH) {
    return [];
  }
  const result: FlattenedSidebarEntry[] = [];
  for (const item of items) {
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

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicSidebarProps>(), {
  ariaLabel: 'Sidebar navigation',
  variant: 'persistent',
  position: 'left',
  open: undefined,
  collapsed: undefined,
  defaultCollapsed: undefined,
  width: 260,
  collapsedWidth: 72,
  items: () => [],
  groups: () => [],
  activeItemId: undefined,
  expandedGroupIds: undefined,
  showCollapseToggle: false,
  disablePortal: false,
  color: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
});

const emit = defineEmits<{
  /** Emitted when drawer visibility changes (`v-model:open`). */
  'update:open': [open: boolean];
  /** Emitted when mini-rail collapsed state changes (`v-model:collapsed`). */
  'update:collapsed': [collapsed: boolean];
  /** Emitted when an enabled navigation item is selected. */
  select: [item: MagicSidebarItem];
  /** Emitted when expanded collapsible group IDs change. */
  'update:expandedGroupIds': [groupIds: string[]];
}>();

const internalOpen = ref<boolean>(
  props.open !== undefined ? props.open : props.variant !== 'modal',
);
watch(
  () => props.open,
  (next) => {
    if (next !== undefined) {
      internalOpen.value = next;
    }
  },
);

const internalCollapsed = ref<boolean>(
  props.collapsed !== undefined
    ? props.collapsed
    : (props.defaultCollapsed ?? props.variant === 'mini'),
);
watch(
  () => props.collapsed,
  (next) => {
    if (next !== undefined) {
      internalCollapsed.value = next;
    }
  },
);

function resolveInitialGroups(): string[] {
  if (props.expandedGroupIds !== undefined) {
    return [...props.expandedGroupIds];
  }
  return props.groups
    .filter((g) => g.collapsible && g.defaultExpanded !== false)
    .map((g) => g.id);
}

const internalExpandedGroups = ref<string[]>(resolveInitialGroups());
watch(
  () => props.expandedGroupIds,
  (next) => {
    if (next !== undefined) {
      internalExpandedGroups.value = [...next];
    }
  },
);

const isOpen = computed(() =>
  props.open !== undefined ? props.open : internalOpen.value,
);
const isCollapsed = computed(() =>
  props.collapsed !== undefined ? props.collapsed : internalCollapsed.value,
);
const effectiveCollapsed = computed(
  () => props.variant !== 'modal' && isCollapsed.value,
);
const resolvedWidth = computed(() =>
  effectiveCollapsed.value
    ? toCssLength(props.collapsedWidth)
    : toCssLength(props.width),
);

const flattenedTopItems = computed(() => flattenSidebarItems(props.items));

function isItemActive(item: MagicSidebarItem): boolean {
  return props.activeItemId !== undefined
    ? item.id === props.activeItemId
    : Boolean(item.active);
}

function handleSelectItem(item: MagicSidebarItem) {
  if (props.disabled || item.disabled) {
    return;
  }
  props.onSelect?.(item);
  emit('select', item);
  if (props.variant === 'modal') {
    setOpen(false);
  }
}

function setOpen(next: boolean) {
  if (props.open === undefined) {
    internalOpen.value = next;
  }
  props.onOpenChange?.(next);
  emit('update:open', next);
}

function handleToggleCollapse() {
  if (props.disabled) {
    return;
  }
  const next = !isCollapsed.value;
  if (props.collapsed === undefined) {
    internalCollapsed.value = next;
  }
  props.onCollapsedChange?.(next);
  emit('update:collapsed', next);
}

function handleCloseModal() {
  if (props.disabled) {
    return;
  }
  setOpen(false);
}

function groupAccordionItems(group: MagicSidebarGroup): AccordionItem[] {
  return [
    {
      id: group.id,
      title: group.title ?? group.id,
      icon: group.icon,
      disabled: props.disabled,
    },
  ];
}

function handleGroupToggle(groupId: string, expandedIds: string[]) {
  const expandedNow = expandedIds.includes(groupId);
  const current =
    props.expandedGroupIds !== undefined
      ? [...props.expandedGroupIds]
      : [...internalExpandedGroups.value];
  const updated = expandedNow
    ? Array.from(new Set([...current, groupId]))
    : current.filter((id) => id !== groupId);
  if (props.expandedGroupIds === undefined) {
    internalExpandedGroups.value = updated;
  }
  props.onExpandedGroupsChange?.(updated);
  emit('update:expandedGroupIds', updated);
}

function isGroupExpanded(groupId: string): boolean {
  const current =
    props.expandedGroupIds !== undefined
      ? props.expandedGroupIds
      : internalExpandedGroups.value;
  return current.includes(groupId);
}

const showHeader = computed(
  () =>
    Boolean(props.headerTitle) ||
    Boolean(props.headerSubtitle) ||
    Boolean(props.headerLogo) ||
    props.showCollapseToggle ||
    props.variant === 'modal',
);

const collapseIcon = computed(() =>
  effectiveCollapsed.value
    ? props.position === 'left'
      ? 'chevron_right'
      : 'chevron_left'
    : props.position === 'left'
      ? 'chevron_left'
      : 'chevron_right',
);
</script>

<template>
  <div
    v-if="isOpen"
    :class="[
      'magic-sidebar-host',
      variant === 'modal' ? 'magic-sidebar-host--modal' : '',
      variant === 'modal' && position === 'right' ? 'justify-end' : '',
    ]"
    :data-testid="
      variant === 'modal' && disablePortal && testId
        ? `${testId}-modal-inline`
        : undefined
    "
  >
    <div
      v-if="variant === 'modal'"
      class="magic-sidebar-backdrop"
      aria-hidden="true"
      @click="handleCloseModal"
    />

    <nav
      v-bind="$attrs"
      :id="id"
      :data-testid="testId"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
      :aria-busy="loading || undefined"
      :class="[
        'magic-sidebar d-flex flex-column bg-surface',
        position === 'left' ? 'border-e' : 'border-s',
        { 'magic-sidebar--disabled': disabled },
      ]"
      :style="{ width: resolvedWidth, minWidth: resolvedWidth }"
    >
      <MagicProgressIndicator
        v-if="loading"
        type="bar"
        mode="indeterminate"
        :color="color"
        size="xs"
      />

      <div
        v-if="showHeader"
        :class="[
          'magic-sidebar__header d-flex align-center border-b pa-3 ga-2',
          effectiveCollapsed ? 'justify-center' : 'justify-space-between',
        ]"
      >
        <div class="d-flex align-center ga-2 overflow-hidden">
          <slot name="headerLogo">
            <v-icon
              v-if="typeof headerLogo === 'string'"
              :icon="normalizeMdiIcon(headerLogo)"
              :color="mapColorIntentToVuetify(color)"
              size="20"
            />
          </slot>

          <div v-if="!effectiveCollapsed && (headerTitle || headerSubtitle)" class="overflow-hidden">
            <div v-if="headerTitle" class="text-subtitle-1 font-weight-bold text-truncate">
              {{ headerTitle }}
            </div>
            <div v-if="headerSubtitle" class="text-caption text-medium-emphasis text-truncate">
              {{ headerSubtitle }}
            </div>
          </div>
        </div>

        <MagicButton
          v-if="showCollapseToggle && variant !== 'modal'"
          kind="icon"
          variant="text"
          color="neutral"
          size="sm"
          :label="effectiveCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          :leading-icon="collapseIcon"
          :aria-label="effectiveCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          :disabled="disabled"
          :test-id="testId ? `${testId}-collapse-toggle` : undefined"
          @click="handleToggleCollapse"
        />

        <MagicButton
          v-if="variant === 'modal'"
          kind="icon"
          variant="text"
          color="neutral"
          size="sm"
          label="Close sidebar"
          leading-icon="close"
          aria-label="Close sidebar"
          :disabled="disabled"
          :test-id="testId ? `${testId}-close` : undefined"
          @click="handleCloseModal"
        />
      </div>

      <div class="magic-sidebar__body flex-grow-1 overflow-y-auto pa-2">
        <template v-if="flattenedTopItems.length > 0">
          <template v-for="entry in flattenedTopItems" :key="entry.key">
            <div v-if="effectiveCollapsed" class="d-flex justify-center py-1">
              <MagicToolTip
                :message="entry.item.tooltip ?? entry.item.label"
                :position="position === 'left' ? 'right' : 'left'"
              >
                <MagicBadge
                  v-if="entry.item.badgeCount && entry.item.badgeCount > 0"
                  :content="entry.item.badgeCount"
                  :color="entry.item.badgeColor ?? color"
                  size="xs"
                >
                  <MagicButton
                    kind="icon"
                    :variant="isItemActive(entry.item) ? 'tonal' : 'text'"
                    :color="isItemActive(entry.item) ? color : 'neutral'"
                    :size="size"
                    :label="entry.item.label"
                    :leading-icon="entry.item.icon ?? 'circle'"
                    :aria-label="entry.item.label"
                    :disabled="disabled || Boolean(entry.item.disabled)"
                    :test-id="testId ? `${testId}-item-${entry.item.id}` : undefined"
                    @click="handleSelectItem(entry.item)"
                  />
                </MagicBadge>
                <MagicButton
                  v-else
                  kind="icon"
                  :variant="isItemActive(entry.item) ? 'tonal' : 'text'"
                  :color="isItemActive(entry.item) ? color : 'neutral'"
                  :size="size"
                  :label="entry.item.label"
                  :leading-icon="entry.item.icon ?? 'circle'"
                  :aria-label="entry.item.label"
                  :disabled="disabled || Boolean(entry.item.disabled)"
                  :test-id="testId ? `${testId}-item-${entry.item.id}` : undefined"
                  @click="handleSelectItem(entry.item)"
                />
              </MagicToolTip>
            </div>

            <div v-else :style="{ paddingLeft: `${entry.depth * 16}px` }">
              <MagicListItem
                :primary-text="entry.item.label"
                :leading-icon="entry.item.icon"
                :trailing-badge="
                  entry.item.badgeCount && entry.item.badgeCount > 0
                    ? entry.item.badgeCount
                    : undefined
                "
                :selected="isItemActive(entry.item)"
                selectable
                :interactive="!(disabled || entry.item.disabled)"
                :disabled="disabled || Boolean(entry.item.disabled)"
                :color="color"
                :size="size"
                :test-id="testId ? `${testId}-item-${entry.item.id}` : undefined"
                @click="handleSelectItem(entry.item)"
              />
            </div>
          </template>
        </template>

        <template v-for="group in groups" :key="group.id">
          <div v-if="effectiveCollapsed" class="py-1">
            <v-divider class="my-1" />
            <div
              v-for="entry in flattenSidebarItems(group.items)"
              :key="entry.key"
              class="d-flex justify-center py-1"
            >
              <MagicToolTip
                :message="entry.item.tooltip ?? entry.item.label"
                :position="position === 'left' ? 'right' : 'left'"
              >
                <MagicButton
                  kind="icon"
                  :variant="isItemActive(entry.item) ? 'tonal' : 'text'"
                  :color="isItemActive(entry.item) ? color : 'neutral'"
                  :size="size"
                  :label="entry.item.label"
                  :leading-icon="entry.item.icon ?? 'circle'"
                  :aria-label="entry.item.label"
                  :disabled="disabled || Boolean(entry.item.disabled)"
                  :test-id="testId ? `${testId}-item-${entry.item.id}` : undefined"
                  @click="handleSelectItem(entry.item)"
                />
              </MagicToolTip>
            </div>
          </div>

          <div v-else-if="group.collapsible" class="py-1">
            <MagicAccordion
              :items="groupAccordionItems(group)"
              multiple
              appearance="outlined"
              :size="size"
              :expanded-ids="isGroupExpanded(group.id) ? [group.id] : []"
              @change="(ids) => handleGroupToggle(group.id, ids)"
            >
              <template #panel>
                <div
                  v-for="entry in flattenSidebarItems(group.items)"
                  :key="entry.key"
                  :style="{ paddingLeft: `${entry.depth * 16}px` }"
                >
                  <MagicListItem
                    :primary-text="entry.item.label"
                    :leading-icon="entry.item.icon"
                    :trailing-badge="
                      entry.item.badgeCount && entry.item.badgeCount > 0
                        ? entry.item.badgeCount
                        : undefined
                    "
                    :selected="isItemActive(entry.item)"
                    selectable
                    :interactive="!(disabled || entry.item.disabled)"
                    :disabled="disabled || Boolean(entry.item.disabled)"
                    :color="color"
                    :size="size"
                    :test-id="testId ? `${testId}-item-${entry.item.id}` : undefined"
                    @click="handleSelectItem(entry.item)"
                  />
                </div>
              </template>
            </MagicAccordion>
          </div>

          <div v-else class="py-2">
            <div v-if="group.title" class="d-flex align-center ga-1 px-3 pb-1 text-overline text-medium-emphasis">
              <v-icon
                v-if="group.icon"
                :icon="normalizeMdiIcon(group.icon)"
                size="14"
              />
              <span>{{ group.title }}</span>
            </div>
            <div
              v-for="entry in flattenSidebarItems(group.items)"
              :key="entry.key"
              :style="{ paddingLeft: `${entry.depth * 16}px` }"
            >
              <MagicListItem
                :primary-text="entry.item.label"
                :leading-icon="entry.item.icon"
                :trailing-badge="
                  entry.item.badgeCount && entry.item.badgeCount > 0
                    ? entry.item.badgeCount
                    : undefined
                "
                :selected="isItemActive(entry.item)"
                selectable
                :interactive="!(disabled || entry.item.disabled)"
                :disabled="disabled || Boolean(entry.item.disabled)"
                :color="color"
                :size="size"
                :test-id="testId ? `${testId}-item-${entry.item.id}` : undefined"
                @click="handleSelectItem(entry.item)"
              />
            </div>
          </div>
        </template>
      </div>

      <div
        v-if="!effectiveCollapsed && ($slots.footer || footerContent)"
        class="magic-sidebar__footer border-t pa-3"
      >
        <slot name="footer">
          <span>{{ footerContent }}</span>
        </slot>
      </div>
    </nav>
  </div>
</template>

<style scoped>
.magic-sidebar-host--modal {
  position: relative;
  display: flex;
  min-height: 320px;
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
}

.magic-sidebar-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  cursor: pointer;
}

.magic-sidebar {
  position: relative;
  z-index: 1;
  max-width: 100%;
  overflow: hidden;
  transition: width 180ms ease;
}

.magic-sidebar--disabled {
  opacity: 0.65;
}
</style>
