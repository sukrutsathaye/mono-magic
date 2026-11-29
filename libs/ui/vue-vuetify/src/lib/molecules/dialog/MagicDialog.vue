<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  DialogActionItem,
  DialogMoleculeProps,
  DialogSize,
} from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicDialog}.
 *
 * Composes Vuetify `v-dialog`, `v-card`, `v-card-title`, `v-card-text`, and
 * `v-card-actions` with {@link MagicButton} close and footer actions, supporting
 * `sm`..`fullscreen` widths, persistent/dismissible modes, scrollable bodies,
 * and `#default` / `#footer` slots.
 */
export interface MagicDialogProps extends DialogMoleculeProps {
  /**
   * Two-way `v-model` alias for `open`, controlling whether the modal overlay is visible.
   */
  modelValue?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicDialogProps>(), {
  open: undefined,
  modelValue: undefined,
  size: 'md',
  dismissible: true,
  closeOnBackdropClick: true,
  closeOnEscape: true,
  showCloseButton: true,
  scrollable: false,
  alignActions: 'end',
});

const emit = defineEmits<{
  /** Emitted to synchronize standard `v-model` open state changes. */
  'update:modelValue': [open: boolean];
  /** Emitted to synchronize named `v-model:open` state changes. */
  'update:open': [open: boolean];
  /** Emitted whenever the dialog transitions from open to closed. */
  close: [];
  /** Emitted with the clicked {@link DialogActionItem} when a footer action button is activated. */
  actionClick: [action: DialogActionItem];
}>();

const MAX_WIDTH_BY_SIZE: Readonly<Record<DialogSize, number | undefined>> = {
  sm: 400,
  md: 560,
  lg: 800,
  fullscreen: undefined,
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

function closeDialog() {
  if (!props.dismissible) return;
  isOpen.value = false;
}
</script>

<template>
  <v-dialog
    v-bind="$attrs"
    :id="id"
    v-model="isOpen"
    :data-testid="testId"
    :aria-label="ariaLabel ?? title"
    :max-width="MAX_WIDTH_BY_SIZE[size]"
    :fullscreen="size === 'fullscreen'"
    :persistent="!dismissible || !closeOnBackdropClick"
    :no-click-animation="!dismissible"
    :scrollable="scrollable"
    @keydown.esc="closeOnEscape && closeDialog()"
  >
    <v-card>
      <v-card-title v-if="title || showCloseButton" class="d-flex align-center justify-space-between">
        <div>
          <div>{{ title }}</div>
          <div v-if="subtitle" class="text-caption text-medium-emphasis font-weight-regular">
            {{ subtitle }}
          </div>
        </div>
        <MagicButton
          v-if="showCloseButton && dismissible"
          kind="icon"
          variant="text"
          size="sm"
          color="neutral"
          leading-icon="close"
          label=""
          aria-label="Close dialog"
          @click="closeDialog"
        />
      </v-card-title>

      <v-card-text>
        <p v-if="content">{{ content }}</p>
        <slot />
      </v-card-text>

      <v-card-actions
        v-if="(actions && actions.length) || $slots.footer"
        :class="alignActions === 'start' ? 'justify-start' : 'justify-end'"
      >
        <slot name="footer">
          <MagicButton
            v-for="(action, idx) in actions"
            :key="action.id ?? `${action.label}-${idx}`"
            :label="action.label"
            :variant="action.variant ?? 'text'"
            :color="action.color ?? 'primary'"
            :leading-icon="action.icon"
            :disabled="action.disabled"
            size="sm"
            @click="emit('actionClick', action)"
          />
        </slot>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
