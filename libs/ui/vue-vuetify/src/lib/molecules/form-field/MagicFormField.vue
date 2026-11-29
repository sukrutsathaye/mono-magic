<script setup lang="ts">
import { computed } from 'vue';
import type {
  AtomicSize,
  FormFieldMoleculeProps,
} from '@mono-magic/atomic-design-interfaces';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicFormField}.
 *
 * Wraps any form control atom in a consistent vertical layout providing an
 * accessible `<label>` with optional required indicator (`*`), a projected
 * control slot, and a `fixed` or `dynamic` subscript region displaying either
 * `errorText` (`role="alert"`) or helper `hint` copy, plus `#label`, `#default`,
 * `#hint`, and `#error` slots.
 */
export interface MagicFormFieldProps extends FormFieldMoleculeProps {
  /**
   * Appends a visual `*` (`aria-hidden="true"`) next to `label` when `true`
   * and `hideRequiredMarker` is `false`.
   */
  required?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicFormFieldProps>(), {
  appearance: 'outlined',
  size: 'md',
  floatLabel: 'auto',
  subscriptSizing: 'fixed',
  hideRequiredMarker: false,
  required: false,
});

const SIZE_CLASS: Readonly<Record<AtomicSize, string>> = {
  xs: 'text-caption',
  sm: 'text-body-2',
  md: 'text-body-1',
  lg: 'text-subtitle-1',
  xl: 'text-h6',
};

const hasError = computed(() => Boolean(props.errorText));
const subscriptText = computed(() => props.errorText || props.hint || '');
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel"
    :class="[
      'magic-form-field d-flex flex-column ga-1',
      `magic-form-field--${appearance}`,
      SIZE_CLASS[size],
      { 'magic-form-field--error': hasError },
    ]"
  >
    <slot name="label">
      <label v-if="label" class="font-weight-medium">
        {{ label }}
        <span
          v-if="required && !hideRequiredMarker"
          class="text-error ms-1"
          aria-hidden="true"
        >
          *
        </span>
      </label>
    </slot>

    <div class="magic-form-field__control">
      <slot />
    </div>

    <div
      v-if="subscriptText || subscriptSizing === 'fixed' || $slots.hint || $slots.error"
      class="magic-form-field__subscript text-caption"
      :style="subscriptSizing === 'fixed' ? { minHeight: '1.25rem' } : undefined"
    >
      <slot v-if="hasError" name="error">
        <span class="text-error" role="alert">{{ errorText }}</span>
      </slot>
      <slot v-else-if="hint || $slots.hint" name="hint">
        <span class="text-medium-emphasis">{{ hint }}</span>
      </slot>
    </div>
  </div>
</template>
