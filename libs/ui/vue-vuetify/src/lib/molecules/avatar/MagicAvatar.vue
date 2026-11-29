<script setup lang="ts">
import { computed } from 'vue';
import type {
  AtomicSize,
  AvatarMoleculeProps,
  AvatarShape,
  AvatarStatus,
} from '@mono-magic/atomic-design-interfaces';
import { mapColorIntentToVuetify, normalizeMdiIcon } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicAvatar}.
 *
 * Composes Vuetify `v-avatar`, `v-badge`, and `v-icon` with an automatic
 * fallback chain (`src` image -> default `<slot>` -> `icon` -> `initials` / derived `name` initials),
 * `AtomicSize` pixel scaling (`24px`..`64px`), geometric `shape` presets, and presence `status` dots.
 */
export type MagicAvatarProps = AvatarMoleculeProps;

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicAvatarProps>(), {
  size: 'md',
  color: 'primary',
  shape: 'circle',
});

const PX_BY_SIZE: Readonly<Record<AtomicSize, number>> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 52,
  xl: 64,
};

const ROUNDED_BY_SHAPE: Readonly<Record<AvatarShape, string>> = {
  circle: 'circle',
  rounded: 'lg',
  square: '0',
};

const STATUS_COLOR_BY_STATE: Readonly<Record<AvatarStatus, string>> = {
  online: 'success',
  busy: 'error',
  offline: 'neutral',
};

const resolvedInitials = computed(() => {
  if (props.initials) return props.initials.slice(0, 2).toUpperCase();
  if (!props.name) return '';
  return props.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
});

const pxSize = computed(() => PX_BY_SIZE[props.size] ?? 40);
</script>

<template>
  <div class="magic-avatar position-relative d-inline-flex">
    <v-avatar
      v-bind="$attrs"
      :id="id"
      :data-testid="testId"
      :aria-label="ariaLabel ?? alt ?? name"
      :size="pxSize"
      :color="src ? undefined : mapColorIntentToVuetify(color)"
      :rounded="ROUNDED_BY_SHAPE[shape]"
      :image="src"
    >
      <slot>
        <v-icon v-if="!src && icon" :icon="normalizeMdiIcon(icon)" />
        <span v-else-if="!src && resolvedInitials" class="font-weight-bold">
          {{ resolvedInitials }}
        </span>
      </slot>
    </v-avatar>

    <v-badge
      v-if="status"
      dot
      :color="STATUS_COLOR_BY_STATE[status]"
      :aria-label="statusLabel ?? status"
      location="bottom end"
      offset-x="4"
      offset-y="4"
      class="magic-avatar__status"
    />
  </div>
</template>
