<script setup lang="ts">
import { ref, watch } from 'vue';
import type { SearchBarMoleculeProps } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import { mapAtomicSizeToDensity, mapColorIntentToVuetify } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicSearchBar}, extending {@link SearchBarMoleculeProps}
 * with standard `v-model` query binding.
 */
export interface MagicSearchBarProps extends SearchBarMoleculeProps {
  /** Two-way `v-model` alias for the search `query` string. */
  modelValue?: string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicSearchBarProps>(), {
  query: undefined,
  modelValue: undefined,
  placeholder: 'Search...',
  submitLabel: 'Search',
  buttonVariant: 'filled',
  buttonColor: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
});

const emit = defineEmits<{
  /** Emitted when the input query changes (`v-model`). */
  'update:modelValue': [value: string];
  /** Emitted when the input query changes (`v-model:query`). */
  'update:query': [value: string];
  /** Emitted when the search form is submitted via button click or Enter key. */
  search: [query: string];
}>();

const internalQuery = ref(props.modelValue ?? props.query ?? '');

watch(
  () => props.modelValue ?? props.query,
  (next) => {
    if (next !== undefined) {
      internalQuery.value = next;
    }
  },
);

function handleInput(val: string) {
  internalQuery.value = val;
  emit('update:modelValue', val);
  emit('update:query', val);
}

function handleSubmit() {
  if (props.disabled || props.loading) return;
  emit('search', internalQuery.value);
}
</script>

<template>
  <form
    class="magic-search-bar d-flex align-center ga-2"
    role="search"
    :aria-label="ariaLabel ?? label ?? 'Search'"
    @submit.prevent="handleSubmit"
  >
    <v-text-field
      v-bind="$attrs"
      :id="id"
      :data-testid="testId"
      :model-value="internalQuery"
      :label="label"
      :placeholder="placeholder"
      :density="mapAtomicSizeToDensity(size)"
      :color="mapColorIntentToVuetify(buttonColor)"
      :disabled="disabled"
      :loading="loading"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      hide-details="auto"
      clearable
      @update:model-value="(v) => handleInput(String(v ?? ''))"
    />
    <MagicButton
      :label="submitLabel"
      :variant="buttonVariant"
      :color="buttonColor"
      :size="size"
      :disabled="disabled"
      :loading="loading"
      type="submit"
    />
  </form>
</template>
