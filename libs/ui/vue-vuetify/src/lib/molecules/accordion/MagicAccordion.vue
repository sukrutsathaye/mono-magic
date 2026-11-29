<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { AccordionMoleculeProps } from '@mono-magic/atomic-design-interfaces';
import { normalizeMdiIcon } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicAccordion}.
 *
 * Wraps Vuetify `v-expansion-panels` (`default` and `popout` variants) with
 * controlled/uncontrolled expansion state (`v-model`, `v-model:expandedIds`,
 * or `defaultExpandedIds`) and a customizable `#panel` scoped slot.
 */
export interface MagicAccordionProps extends AccordionMoleculeProps {
  /**
   * Two-way `v-model` alias for `expandedIds`, holding the currently expanded
   * panel identifier(s).
   */
  modelValue?: readonly string[];
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicAccordionProps>(), {
  multiple: false,
  expandedIds: undefined,
  defaultExpandedIds: () => [],
  modelValue: undefined,
  appearance: 'outlined',
  size: 'md',
});

const emit = defineEmits<{
  /** Emitted when expanded panel IDs change (`v-model:expandedIds`). */
  'update:expandedIds': [ids: string[]];
  /** Emitted for standard Vue `v-model` two-way expansion binding. */
  'update:modelValue': [ids: string[]];
  /** Emitted whenever the active set of expanded panel IDs changes. */
  change: [ids: string[]];
}>();

function resolveInitialIds(): string[] {
  if (props.modelValue !== undefined) return [...props.modelValue];
  if (props.expandedIds !== undefined) return [...props.expandedIds];
  if (props.defaultExpandedIds?.length) return [...props.defaultExpandedIds];
  return props.items.filter((i) => i.expanded).map((i) => i.id);
}

const internalIds = ref<string[]>(resolveInitialIds());

watch(
  () => (props.modelValue !== undefined ? props.modelValue : props.expandedIds),
  (next) => {
    if (next !== undefined) {
      internalIds.value = [...next];
    }
  },
);

const panelModel = computed<string | string[] | undefined>({
  get: () => (props.multiple ? internalIds.value : internalIds.value[0]),
  set: (val) => {
    const next = Array.isArray(val) ? val : val ? [val] : [];
    internalIds.value = next;
    emit('update:expandedIds', next);
    emit('update:modelValue', next);
    emit('change', next);
  },
});
</script>

<template>
  <v-expansion-panels
    v-bind="$attrs"
    :id="id"
    v-model="panelModel"
    :data-testid="testId"
    :aria-label="ariaLabel"
    :multiple="multiple"
    :variant="appearance === 'raised' ? 'popout' : 'default'"
    class="magic-accordion"
  >
    <v-expansion-panel
      v-for="item in items"
      :key="item.id"
      :value="item.id"
      :disabled="item.disabled"
    >
      <v-expansion-panel-title>
        <v-icon v-if="item.icon" :icon="normalizeMdiIcon(item.icon)" class="me-2" size="small" />
        <span class="font-weight-medium">{{ item.title }}</span>
        <span v-if="item.summary" class="text-caption text-medium-emphasis ms-3">
          {{ item.summary }}
        </span>
      </v-expansion-panel-title>
      <v-expansion-panel-text>
        <slot name="panel" :item="item">
          {{ item.content }}
        </slot>
      </v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
</template>
