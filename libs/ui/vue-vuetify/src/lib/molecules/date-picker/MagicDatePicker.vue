<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  DatePickerMoleculeProps,
  DateRangeValue,
} from '@mono-magic/atomic-design-interfaces';
import { mapAtomicSizeToDensity, mapColorIntentToVuetify } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicDatePicker}.
 */
export interface MagicDatePickerProps extends DatePickerMoleculeProps {
  /** `v-model` alias for single `value`. */
  modelValue?: string | null;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicDatePickerProps>(), {
  mode: 'single',
  value: undefined,
  defaultValue: null,
  modelValue: undefined,
  rangeValue: undefined,
  defaultRangeValue: () => ({ start: null, end: null }),
  enableTime: false,
  appearance: 'outlined',
  size: 'md',
  required: false,
  disabled: false,
  readOnly: false,
  clearable: false,
  color: 'primary',
});

const emit = defineEmits<{
  /** Emitted for `v-model` single date updates. */
  'update:modelValue': [value: string | null];
  /** Emitted when single date value changes. */
  change: [value: string | null];
  /** Emitted when range value changes. */
  rangeChange: [range: DateRangeValue];
}>();

const singleValue = ref<string>(
  props.modelValue ?? props.value ?? props.defaultValue ?? '',
);
const rangeState = ref<DateRangeValue>(
  props.rangeValue ?? props.defaultRangeValue ?? { start: null, end: null },
);

watch(
  () => (props.modelValue !== undefined ? props.modelValue : props.value),
  (next) => {
    if (next !== undefined) {
      singleValue.value = next ?? '';
    }
  },
);

watch(
  () => props.rangeValue,
  (next) => {
    if (next) {
      rangeState.value = { ...next };
    }
  },
);

const inputType = computed(() => (props.enableTime ? 'datetime-local' : 'date'));

function handleSingleUpdate(raw: string) {
  const normalized = raw.trim() || null;
  singleValue.value = raw;
  emit('update:modelValue', normalized);
  emit('change', normalized);
}

function handleRangePart(part: 'start' | 'end', raw: string) {
  const next: DateRangeValue = {
    ...rangeState.value,
    [part]: raw.trim() || null,
  };
  rangeState.value = next;
  emit('rangeChange', next);
}
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? label"
    class="magic-date-picker"
  >
    <v-text-field
      v-if="mode === 'single'"
      :model-value="singleValue"
      :type="inputType"
      :label="label"
      :placeholder="placeholder"
      :hint="hint"
      :error-messages="errorText ? [errorText] : []"
      :variant="appearance === 'filled' ? 'filled' : 'outlined'"
      :density="mapAtomicSizeToDensity(size)"
      :color="mapColorIntentToVuetify(color)"
      :min="minDate"
      :max="maxDate"
      :required="required"
      :disabled="disabled"
      :readonly="readOnly"
      :clearable="clearable && !disabled && !readOnly"
      :persistent-hint="Boolean(hint)"
      @update:model-value="(v) => handleSingleUpdate(String(v ?? ''))"
    />

    <div v-else class="d-flex flex-wrap ga-3">
      <v-text-field
        :model-value="rangeState.start ?? ''"
        :type="inputType"
        :label="startPlaceholder ?? 'Start date'"
        :variant="appearance === 'filled' ? 'filled' : 'outlined'"
        :density="mapAtomicSizeToDensity(size)"
        :color="mapColorIntentToVuetify(color)"
        :min="minDate"
        :max="rangeState.end ?? maxDate"
        :disabled="disabled"
        :readonly="readOnly"
        @update:model-value="(v) => handleRangePart('start', String(v ?? ''))"
      />
      <v-text-field
        :model-value="rangeState.end ?? ''"
        :type="inputType"
        :label="endPlaceholder ?? 'End date'"
        :variant="appearance === 'filled' ? 'filled' : 'outlined'"
        :density="mapAtomicSizeToDensity(size)"
        :color="mapColorIntentToVuetify(color)"
        :min="rangeState.start ?? minDate"
        :max="maxDate"
        :disabled="disabled"
        :readonly="readOnly"
        @update:model-value="(v) => handleRangePart('end', String(v ?? ''))"
      />
    </div>
  </div>
</template>
