<script setup lang="ts">
import type { ListItemMoleculeProps } from '@mono-magic/atomic-design-interfaces';
import { mapColorIntentToVuetify, normalizeMdiIcon } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicListItem}.
 *
 * Composes Vuetify `v-list-item`, `v-list-item-title`, `v-list-item-subtitle`,
 * `v-avatar`, `v-badge`, `v-icon`, and `v-divider` across 1–3 text lines
 * (`overlineText`, `primaryText`, `secondaryText`), `standard` / `outlined` / `filled`
 * appearances, `interactive` and `selectable` modes, and `#leading` / `#trailing` slots.
 */
export type MagicListItemProps = ListItemMoleculeProps;

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicListItemProps>(), {
  interactive: false,
  selectable: false,
  selected: false,
  disabled: false,
  divider: false,
  dense: false,
  color: 'primary',
  size: 'md',
  appearance: 'standard',
});

const emit = defineEmits<{
  /** Emitted when an enabled `interactive` or `selectable` row is clicked. */
  click: [];
  /** Emitted with the next boolean selection state when a `selectable` row toggles. */
  selectedChange: [selected: boolean];
}>();

function handleClick() {
  if (props.disabled) return;
  if (props.interactive || props.selectable) {
    emit('click');
  }
  if (props.selectable) {
    emit('selectedChange', !props.selected);
  }
}
</script>

<template>
  <div class="magic-list-item">
    <v-list-item
      v-bind="$attrs"
      :id="id"
      :data-testid="testId"
      :aria-label="ariaLabel ?? primaryText"
      :active="selected"
      :disabled="disabled"
      :link="interactive || selectable"
      :density="dense || size === 'xs' || size === 'sm' ? 'compact' : 'default'"
      :color="mapColorIntentToVuetify(color)"
      :variant="appearance === 'outlined' ? 'outlined' : appearance === 'filled' ? 'tonal' : 'text'"
      @click="handleClick"
    >
      <template v-if="leadingIcon || leadingAvatarSrc || leadingAvatarText || $slots.leading" #prepend>
        <slot name="leading">
          <v-avatar
            v-if="leadingAvatarSrc || leadingAvatarText"
            size="36"
            :color="mapColorIntentToVuetify(color)"
            :image="leadingAvatarSrc"
          >
            <span v-if="!leadingAvatarSrc">{{ leadingAvatarText }}</span>
          </v-avatar>
          <v-icon v-else-if="leadingIcon" :icon="normalizeMdiIcon(leadingIcon)" />
        </slot>
      </template>

      <div v-if="overlineText" class="text-overline text-medium-emphasis">
        {{ overlineText }}
      </div>
      <v-list-item-title>{{ primaryText }}</v-list-item-title>
      <v-list-item-subtitle v-if="secondaryText">{{ secondaryText }}</v-list-item-subtitle>

      <template v-if="trailingIcon || trailingText || trailingBadge !== undefined || $slots.trailing" #append>
        <slot name="trailing">
          <span v-if="trailingText" class="text-caption text-medium-emphasis me-2">
            {{ trailingText }}
          </span>
          <v-badge
            v-if="trailingBadge !== undefined"
            :content="trailingBadge"
            :color="mapColorIntentToVuetify(color)"
            inline
            class="me-1"
          />
          <v-icon v-if="trailingIcon" :icon="normalizeMdiIcon(trailingIcon)" />
        </slot>
      </template>
    </v-list-item>
    <v-divider v-if="divider" />
  </div>
</template>
