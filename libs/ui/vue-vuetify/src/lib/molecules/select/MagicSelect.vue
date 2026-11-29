<script setup lang="ts" generic="T extends string | number = string | number">
import { computed, ref, watch } from 'vue';
import type {
  SelectMoleculeProps,
  SelectOption,
} from '@mono-magic/atomic-design-interfaces';
import { mapAtomicSizeToDensity } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicSelect}, extending {@link SelectMoleculeProps}
 * with generic two-way `v-model` selection binding.
 */
export interface MagicSelectProps<V extends string | number = string | number>
  extends SelectMoleculeProps<V> {
  /** Two-way `v-model` alias for the selected single or multi-select `value`. */
  modelValue?: V | readonly V[] | null;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicSelectProps<T>>(), {
  options: () => [],
  optionGroups: () => [],
  value: undefined,
  modelValue: undefined,
  appearance: 'outlined',
  size: 'md',
  multiple: false,
  required: false,
  disabled: false,
  customTriggerSummary: false,
});

const emit = defineEmits<{
  /** Emitted when the selected option value(s) update (`v-model`). */
  'update:modelValue': [value: T | T[] | null];
  /** Emitted when the user changes the selected option value(s). */
  change: [value: T | T[] | null];
}>();

interface FlattenedSelectItem {
  readonly title: string;
  readonly value?: T;
  readonly disabled?: boolean;
  readonly header?: string;
}

const flatItems = computed<FlattenedSelectItem[]>(() => {
  if (props.optionGroups && props.optionGroups.length > 0) {
    const items: FlattenedSelectItem[] = [];
    for (const group of props.optionGroups) {
      items.push({ title: group.label, header: group.label });
      for (const opt of group.options) {
        items.push({
          title: opt.label,
          value: opt.value,
          disabled: Boolean(group.disabled || opt.disabled),
        });
      }
    }
    return items;
  }
  return (props.options ?? []).map((opt: SelectOption<T>) => ({
    title: opt.label,
    value: opt.value,
    disabled: opt.disabled,
  }));
});

const internalValue = ref<T | T[] | null>(
  (props.modelValue !== undefined
    ? props.modelValue
    : props.value !== undefined
      ? props.value
      : props.multiple
        ? []
        : null) as T | T[] | null,
);

watch(
  () => (props.modelValue !== undefined ? props.modelValue : props.value),
  (next) => {
    if (next !== undefined) {
      internalValue.value = next as T | T[] | null;
    }
  },
);

function handleUpdate(next: unknown) {
  const normalized = (next ?? (props.multiple ? [] : null)) as T | T[] | null;
  internalValue.value = normalized;
  emit('update:modelValue', normalized);
  emit('change', normalized);
}
</script>

<template>
  <v-select
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? label"
    :model-value="internalValue"
    :items="flatItems"
    :label="label"
    :placeholder="placeholder"
    :hint="hint"
    :error-messages="errorText ? [errorText] : []"
    :variant="appearance === 'filled' ? 'filled' : 'outlined'"
    :density="mapAtomicSizeToDensity(size)"
    :multiple="multiple"
    :chips="multiple && customTriggerSummary"
    :disabled="disabled"
    :required="required"
    :persistent-hint="Boolean(hint)"
    item-title="title"
    item-value="value"
    @update:model-value="handleUpdate"
  />
</template>
