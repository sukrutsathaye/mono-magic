<script setup lang="ts">
import { ref, watch } from 'vue';
import type { StepItem, StepperMoleculeProps } from '@mono-magic/atomic-design-interfaces';
import { mapColorIntentToVuetify, normalizeMdiIcon } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicStepper}, extending {@link StepperMoleculeProps}
 * with standard `v-model` step index binding.
 */
export interface MagicStepperProps extends StepperMoleculeProps {
  /** Two-way `v-model` alias for the 0-indexed `activeStep`. */
  modelValue?: number;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicStepperProps>(), {
  activeStep: undefined,
  defaultActiveStep: 0,
  modelValue: undefined,
  orientation: 'horizontal',
  linear: false,
  color: 'primary',
  size: 'md',
});

const emit = defineEmits<{
  /** Emitted when the 0-indexed active step updates (`v-model`). */
  'update:modelValue': [stepIndex: number];
  /** Emitted when the user activates an enabled step. */
  stepChange: [stepIndex: number];
}>();

const currentStep = ref<number>(
  props.modelValue ?? props.activeStep ?? props.defaultActiveStep,
);

watch(
  () => (props.modelValue !== undefined ? props.modelValue : props.activeStep),
  (next) => {
    if (next !== undefined) {
      currentStep.value = next;
    }
  },
);

function selectStep(index: number, step: StepItem) {
  if (step.disabled) return;
  if (props.linear && index > currentStep.value + 1) return;
  currentStep.value = index;
  emit('update:modelValue', index);
  emit('stepChange', index);
}
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? 'Stepper'"
    :class="[
      'magic-stepper d-flex ga-4',
      orientation === 'vertical' ? 'flex-column' : 'flex-row flex-wrap align-start',
    ]"
  >
    <div
      v-for="(step, idx) in steps"
      :key="step.id"
      class="d-flex align-start ga-2"
    >
      <button
        type="button"
        :disabled="step.disabled"
        :aria-current="idx === currentStep ? 'step' : undefined"
        :class="[
          'd-inline-flex align-center justify-center rounded-circle border-0 font-weight-bold',
          idx === currentStep
            ? `bg-${mapColorIntentToVuetify(color)} text-white`
            : step.error || step.status === 'error'
              ? 'bg-error text-white'
              : step.completed || step.status === 'completed'
                ? 'bg-success text-white'
                : 'bg-grey-lighten-2 text-high-emphasis',
        ]"
        style="width: 32px; height: 32px; cursor: pointer"
        @click="selectStep(idx, step)"
      >
        <v-icon v-if="step.icon" :icon="normalizeMdiIcon(step.icon)" size="small" />
        <v-icon v-else-if="step.completed || step.status === 'completed'" icon="mdi-check" size="small" />
        <span v-else>{{ idx + 1 }}</span>
      </button>

      <div>
        <div class="font-weight-medium">
          {{ step.label }}
          <span v-if="step.optional" class="text-caption text-medium-emphasis ms-1">
            ({{ step.optionalLabel ?? 'Optional' }})
          </span>
        </div>
        <div v-if="step.description" class="text-caption text-medium-emphasis">
          {{ step.description }}
        </div>
        <div v-if="step.error && step.errorMessage" class="text-caption text-error" role="alert">
          {{ step.errorMessage }}
        </div>
      </div>
    </div>
  </div>
</template>
