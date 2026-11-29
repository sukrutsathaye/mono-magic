<script setup lang="ts">
import { computed } from 'vue';
import type {
  AlertMoleculeProps,
  AlertSeverity,
  AlertVariant,
} from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import { mapAtomicSizeToDensity, normalizeMdiIcon } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicAlert}.
 *
 * Composes Vuetify `v-alert` and {@link MagicButton} across `info`, `success`,
 * `warning`, and `error` severities with `standard` (`tonal`), `filled` (`flat`),
 * and `outlined` surface variants, dismissible close controls, and `#default` / `#action` slots.
 */
export type MagicAlertProps = AlertMoleculeProps;

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicAlertProps>(), {
  severity: 'info',
  variant: 'standard',
  hideIcon: false,
  dismissible: false,
  size: 'md',
});

const emit = defineEmits<{
  /** Emitted when the user clicks the dismiss (`closable`) icon button. */
  close: [];
  /** Emitted when the inline `actionLabel` {@link MagicButton} is clicked. */
  actionClick: [];
}>();

const VUETIFY_VARIANT_MAP: Readonly<Record<AlertVariant, 'tonal' | 'flat' | 'outlined'>> = {
  standard: 'tonal',
  filled: 'flat',
  outlined: 'outlined',
};

const resolvedVariant = computed(
  () => VUETIFY_VARIANT_MAP[props.variant as AlertVariant] ?? 'tonal',
);

const resolvedIcon = computed<string | false | undefined>(() => {
  if (props.hideIcon) return false;
  return props.icon ? normalizeMdiIcon(props.icon) : undefined;
});
</script>

<template>
  <v-alert
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel"
    :type="(severity as AlertSeverity)"
    :variant="resolvedVariant"
    :title="title"
    :text="message"
    :icon="resolvedIcon"
    :closable="dismissible"
    :density="mapAtomicSizeToDensity(size)"
    role="alert"
    class="magic-alert"
    @click:close="emit('close')"
  >
    <template v-if="$slots.default" #default>
      <slot />
    </template>
    <template v-if="actionLabel || $slots.action" #append>
      <slot name="action">
        <MagicButton
          v-if="actionLabel"
          :label="actionLabel"
          variant="text"
          size="sm"
          :color="severity === 'info' ? 'primary' : severity"
          @click="emit('actionClick')"
        />
      </slot>
    </template>
  </v-alert>
</template>
