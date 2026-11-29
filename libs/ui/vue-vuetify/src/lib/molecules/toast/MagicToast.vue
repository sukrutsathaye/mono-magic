<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  AlertSeverity,
  ToastMoleculeProps,
  ToastPosition,
} from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicToast}, extending {@link ToastMoleculeProps}
 * with standard `v-model` open visibility binding.
 */
export interface MagicToastProps extends ToastMoleculeProps {
  /** Two-way `v-model` alias for the toast `open` state. */
  modelValue?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicToastProps>(), {
  open: undefined,
  modelValue: undefined,
  severity: 'info',
  duration: 4000,
  position: 'bottom-right',
  dismissible: true,
});

const emit = defineEmits<{
  /** Emitted when the toast open visibility changes (`v-model`). */
  'update:modelValue': [open: boolean];
  /** Emitted when the toast open visibility changes (`v-model:open`). */
  'update:open': [open: boolean];
  /** Emitted when the toast is dismissed or closes. */
  close: [];
  /** Emitted when the optional inline action button is clicked. */
  actionClick: [];
}>();

const LOCATION_BY_POSITION: Readonly<Record<ToastPosition, 'top left' | 'top center' | 'top right' | 'bottom left' | 'bottom center' | 'bottom right'>> = {
  'top-left': 'top left',
  'top-center': 'top center',
  'top-right': 'top right',
  'bottom-left': 'bottom left',
  'bottom-center': 'bottom center',
  'bottom-right': 'bottom right',
};

const COLOR_BY_SEVERITY: Readonly<Record<AlertSeverity, string>> = {
  info: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

const internalOpen = ref(Boolean(props.modelValue ?? props.open));

watch(
  () => (props.modelValue !== undefined ? props.modelValue : props.open),
  (next) => {
    if (next !== undefined) {
      internalOpen.value = next;
    }
  },
);

const isOpen = computed({
  get: () => internalOpen.value,
  set: (val: boolean) => {
    internalOpen.value = val;
    emit('update:modelValue', val);
    emit('update:open', val);
    if (!val) emit('close');
  },
});

const resolvedTimeout = computed(() => (props.duration === null ? -1 : props.duration));
</script>

<template>
  <v-snackbar
    v-bind="$attrs"
    :id="id"
    v-model="isOpen"
    :data-testid="testId"
    :aria-label="ariaLabel ?? title ?? message"
    :color="COLOR_BY_SEVERITY[severity]"
    :location="LOCATION_BY_POSITION[position]"
    :timeout="resolvedTimeout"
    role="status"
  >
    <div>
      <div v-if="title" class="font-weight-bold">{{ title }}</div>
      <div>{{ message }}</div>
    </div>

    <template v-if="actionLabel || dismissible" #actions>
      <MagicButton
        v-if="actionLabel"
        :label="actionLabel"
        variant="text"
        size="sm"
        color="neutral"
        @click="emit('actionClick')"
      />
      <MagicButton
        v-if="dismissible"
        kind="icon"
        variant="text"
        size="sm"
        color="neutral"
        leading-icon="close"
        label=""
        aria-label="Dismiss notification"
        @click="isOpen = false"
      />
    </template>
  </v-snackbar>
</template>
