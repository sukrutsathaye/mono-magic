<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  MenuItem,
  MenuMoleculeProps,
} from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import {
  mapAtomicSizeToDensity,
  mapColorIntentToVuetify,
  normalizeMdiIcon,
} from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicMenu}, extending {@link MenuMoleculeProps}
 * with two-way `v-model:open` visibility binding.
 */
export interface MagicMenuProps extends MenuMoleculeProps {
  /** Controlled open visibility state (`v-model:open`). */
  open?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicMenuProps>(), {
  triggerLabel: 'Menu',
  triggerIcon: 'more_vert',
  triggerType: 'button',
  xPosition: 'after',
  yPosition: 'below',
  overlapTrigger: false,
  hasBackdrop: false,
  disabled: false,
  size: 'md',
  color: 'primary',
  open: undefined,
});

const emit = defineEmits<{
  /** Emitted when the menu open visibility changes (`v-model:open`). */
  'update:open': [open: boolean];
  /** Emitted when an enabled menu item is activated. */
  itemClick: [item: MenuItem];
}>();

const internalOpen = ref(Boolean(props.open));

watch(
  () => props.open,
  (next) => {
    if (next !== undefined) {
      internalOpen.value = next;
    }
  },
);

const isOpen = computed({
  get: () => (props.open !== undefined ? props.open : internalOpen.value),
  set: (val: boolean) => {
    internalOpen.value = val;
    emit('update:open', val);
  },
});

const locationToken = computed(() => {
  const vertical = props.yPosition === 'above' ? 'top' : 'bottom';
  const horizontal = props.xPosition === 'before' ? 'end' : 'start';
  return `${vertical} ${horizontal}` as const;
});

function handleItemSelect(item: MenuItem) {
  if (item.disabled) return;
  emit('itemClick', item);
  isOpen.value = false;
}
</script>

<template>
  <v-menu
    v-model="isOpen"
    :location="locationToken"
    :offset="overlapTrigger ? 0 : 4"
    :scrim="hasBackdrop"
    :disabled="disabled"
  >
    <template #activator="{ props: activatorProps }">
      <slot name="trigger" :activator-props="activatorProps">
        <MagicButton
          v-bind="{ ...$attrs, ...activatorProps }"
          :id="id"
          :test-id="testId"
          :aria-label="ariaLabel ?? triggerLabel"
          :kind="triggerType === 'icon' ? 'icon' : 'default'"
          :label="triggerType === 'icon' ? '' : triggerLabel"
          :leading-icon="triggerType === 'icon' ? triggerIcon : undefined"
          :size="size"
          :color="color"
          :disabled="disabled"
          variant="outlined"
        />
      </slot>
    </template>

    <v-list :density="mapAtomicSizeToDensity(size)" :color="mapColorIntentToVuetify(color)">
      <template v-for="(item, idx) in items" :key="item.id ?? `${item.label}-${idx}`">
        <v-list-item
          :title="item.label"
          :prepend-icon="item.icon ? normalizeMdiIcon(item.icon) : undefined"
          :disabled="item.disabled"
          :href="item.link"
          :role="item.role ?? 'menuitem'"
          @click="handleItemSelect(item)"
        >
          <template v-if="item.children?.length" #append>
            <v-icon icon="mdi-chevron-right" size="small" />
          </template>
        </v-list-item>
      </template>
    </v-list>
  </v-menu>
</template>
