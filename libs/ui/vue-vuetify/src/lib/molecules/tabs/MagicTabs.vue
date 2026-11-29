<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { TabsMoleculeProps } from '@mono-magic/atomic-design-interfaces';
import {
  mapAtomicSizeToDensity,
  mapColorIntentToVuetify,
  normalizeMdiIcon,
} from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicTabs}, extending {@link TabsMoleculeProps}
 * with standard `v-model` active tab ID binding.
 */
export interface MagicTabsProps extends TabsMoleculeProps {
  /** Two-way `v-model` alias for `activeTabId`. */
  modelValue?: string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicTabsProps>(), {
  activeTabId: undefined,
  defaultActiveTabId: undefined,
  modelValue: undefined,
  orientation: 'horizontal',
  variant: 'primary',
  scrollable: false,
  lazy: false,
  color: 'primary',
  size: 'md',
});

const emit = defineEmits<{
  /** Emitted when the active tab ID updates (`v-model`). */
  'update:modelValue': [tabId: string];
  /** Emitted when the active tab ID updates (`v-model:activeTabId`). */
  'update:activeTabId': [tabId: string];
  /** Emitted when the user switches to a different tab. */
  change: [tabId: string];
}>();

const firstEnabledId = computed(
  () => props.items.find((i) => !i.disabled)?.id ?? props.items[0]?.id ?? '',
);

const internalTab = ref<string>(
  props.modelValue ?? props.activeTabId ?? props.defaultActiveTabId ?? firstEnabledId.value,
);

watch(
  () => (props.modelValue !== undefined ? props.modelValue : props.activeTabId),
  (next) => {
    if (next !== undefined) {
      internalTab.value = next;
    }
  },
);

const activeTab = computed({
  get: () => internalTab.value,
  set: (val: string) => {
    internalTab.value = val;
    emit('update:modelValue', val);
    emit('update:activeTabId', val);
    emit('change', val);
  },
});
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel"
    :class="[
      'magic-tabs',
      orientation === 'vertical' ? 'd-flex flex-row ga-4' : 'd-flex flex-column',
    ]"
  >
    <v-tabs
      v-model="activeTab"
      :direction="orientation"
      :color="mapColorIntentToVuetify(color)"
      :density="mapAtomicSizeToDensity(size)"
      :show-arrows="scrollable"
    >
      <v-tab
        v-for="item in items"
        :key="item.id"
        :value="item.id"
        :disabled="item.disabled"
      >
        <v-icon v-if="item.icon" :icon="normalizeMdiIcon(item.icon)" class="me-2" size="small" />
        <span>{{ item.label }}</span>
        <v-badge
          v-if="item.badgeContent !== undefined"
          :content="item.badgeContent"
          inline
          class="ms-2"
        />
      </v-tab>
    </v-tabs>

    <v-window v-model="activeTab" class="flex-grow-1 pt-3">
      <v-window-item
        v-for="item in items"
        :key="item.id"
        :value="item.id"
      >
        <slot name="panel" :item="item">
          <div v-if="item.content">{{ item.content }}</div>
        </slot>
      </v-window-item>
    </v-window>
  </div>
</template>
