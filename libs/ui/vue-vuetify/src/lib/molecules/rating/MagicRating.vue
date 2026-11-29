<script setup lang="ts">
import { ref, watch } from 'vue';
import type { RatingMoleculeProps } from '@mono-magic/atomic-design-interfaces';
import { mapColorIntentToVuetify, normalizeMdiIcon } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicRating}, extending {@link RatingMoleculeProps}
 * with standard `v-model` rating binding.
 */
export interface MagicRatingProps extends RatingMoleculeProps {
  /** Two-way `v-model` alias for the numeric rating `value`. */
  modelValue?: number;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicRatingProps>(), {
  value: undefined,
  defaultValue: 0,
  modelValue: undefined,
  max: 5,
  precision: 1,
  readOnly: false,
  disabled: false,
  showValue: false,
  icon: 'star',
  emptyIcon: 'star_border',
  color: 'warning',
  size: 'md',
});

const emit = defineEmits<{
  /** Emitted when the rating score updates (`v-model`). */
  'update:modelValue': [value: number];
  /** Emitted when the user selects a new rating value. */
  change: [value: number];
}>();

const currentValue = ref<number>(props.modelValue ?? props.value ?? props.defaultValue);

watch(
  () => (props.modelValue !== undefined ? props.modelValue : props.value),
  (next) => {
    if (next !== undefined) {
      currentValue.value = next;
    }
  },
);

function handleUpdate(val: number | string) {
  const num = Number(val) || 0;
  currentValue.value = num;
  emit('update:modelValue', num);
  emit('change', num);
}
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? label ?? 'Rating'"
    class="magic-rating d-inline-flex align-center ga-2"
  >
    <span v-if="label" class="text-body-2 font-weight-medium">{{ label }}</span>

    <v-rating
      :model-value="currentValue"
      :length="max"
      :half-increments="precision === 0.5"
      :readonly="readOnly"
      :disabled="disabled"
      :color="mapColorIntentToVuetify(color)"
      :full-icon="normalizeMdiIcon(icon)"
      :empty-icon="normalizeMdiIcon(emptyIcon)"
      hover
      @update:model-value="handleUpdate"
    />

    <span v-if="showValue" class="text-body-2 font-weight-medium">
      {{ currentValue.toFixed(precision === 0.5 ? 1 : 0) }}
    </span>
    <span v-if="reviewCount !== undefined" class="text-caption text-medium-emphasis">
      ({{ reviewCount }})
    </span>
  </div>
</template>
