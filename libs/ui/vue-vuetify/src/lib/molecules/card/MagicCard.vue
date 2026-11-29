<script setup lang="ts">
import { computed } from 'vue';
import type {
  CardActionItem,
  CardAppearance,
  CardImageSize,
  CardMoleculeProps,
  CardVariant,
} from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicChip from '../../atoms/chip/MagicChip.vue';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicCard}.
 *
 * Composes Vuetify `v-card`, `v-img`, `v-card-title`, `v-card-subtitle`,
 * `v-card-text`, and `v-card-actions` with {@link MagicChip} and {@link MagicButton}
 * atoms, plus `#media`, `#header`, `#default`, and `#footer` slots.
 */
export interface MagicCardProps extends CardMoleculeProps {
  /**
   * Optional Material 3 / Vuetify shadow elevation override (`0`..`24`) applied
   * when `appearance` is `'raised'`.
   */
  elevation?: number;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicCardProps>(), {
  appearance: 'outlined',
  variant: 'basic',
  imageSize: 'medium',
  alignActions: 'end',
  elevation: 2,
});

const emit = defineEmits<{
  /** Emitted with the clicked {@link CardActionItem} when a footer action button is activated. */
  actionClick: [action: CardActionItem];
}>();

const IMAGE_HEIGHT_BY_SIZE: Readonly<Record<CardImageSize, number>> = {
  small: 120,
  medium: 180,
  large: 240,
  'extra-large': 320,
  full: 360,
};

const resolvedVariant = computed<'outlined' | 'elevated'>(() =>
  (props.appearance as CardAppearance) === 'raised' ? 'elevated' : 'outlined',
);

const resolvedImageHeight = computed(
  () => IMAGE_HEIGHT_BY_SIZE[props.imageSize as CardImageSize] ?? 180,
);

const showActions = computed(
  () =>
    (props.actions?.length ?? 0) > 0 &&
    ((props.variant as CardVariant) === 'with-actions' ||
      props.variant === 'basic' ||
      Boolean(props.actions?.length)),
);
</script>

<template>
  <v-card
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel"
    :variant="resolvedVariant"
    :elevation="appearance === 'raised' ? elevation : 0"
    :style="width ? { width } : undefined"
    class="magic-card"
  >
    <slot name="media">
      <v-img
        v-if="imageSrc"
        :src="imageSrc"
        :alt="imageAlt ?? title ?? 'Card media'"
        :height="resolvedImageHeight"
        cover
      />
    </slot>

    <slot name="header">
      <v-card-title v-if="title">{{ title }}</v-card-title>
      <v-card-subtitle v-if="subtitle">{{ subtitle }}</v-card-subtitle>
    </slot>

    <v-card-text v-if="content || $slots.default || (chips && chips.length)">
      <p v-if="content" class="mb-2">{{ content }}</p>
      <slot />
      <div v-if="chips && chips.length" class="mt-2">
        <MagicChip :chips="chips" variant="basic" />
      </div>
    </v-card-text>

    <v-card-actions
      v-if="showActions || $slots.footer"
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
</template>
