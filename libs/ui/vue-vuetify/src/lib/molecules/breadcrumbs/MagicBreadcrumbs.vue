<script setup lang="ts">
import { computed } from 'vue';
import type {
  BreadcrumbItem,
  BreadcrumbsMoleculeProps,
} from '@mono-magic/atomic-design-interfaces';
import { mapColorIntentToVuetify, normalizeMdiIcon } from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicBreadcrumbs}.
 *
 * Renders an accessible `<nav aria-label="Breadcrumb"><ol>` trail with Vuetify
 * `v-icon` glyphs, automatic `maxItems` ellipsis collapsing (`itemsBeforeCollapse`
 * and `itemsAfterCollapse`), polymorphic `<a>` / `<button>` items, and `aria-current="page"`.
 */
export type MagicBreadcrumbsProps = BreadcrumbsMoleculeProps;

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicBreadcrumbsProps>(), {
  separator: '/',
  maxItems: undefined,
  itemsBeforeCollapse: 1,
  itemsAfterCollapse: 1,
  color: 'primary',
  size: 'md',
  disabled: false,
});

const emit = defineEmits<{
  /** Emitted with the clicked {@link BreadcrumbItem} when an interactive ancestor crumb is activated. */
  itemClick: [item: BreadcrumbItem];
}>();

interface DisplayCrumb {
  readonly kind: 'item' | 'ellipsis';
  readonly key: string;
  readonly item?: BreadcrumbItem;
}

const displayItems = computed<DisplayCrumb[]>(() => {
  const list = props.items ?? [];
  if (!props.maxItems || list.length <= props.maxItems) {
    return list.map((item) => ({ kind: 'item', key: item.id, item }));
  }
  const before = Math.max(1, props.itemsBeforeCollapse);
  const after = Math.max(1, props.itemsAfterCollapse);
  if (before + after >= list.length) {
    return list.map((item) => ({ kind: 'item', key: item.id, item }));
  }
  return [
    ...list.slice(0, before).map((item) => ({ kind: 'item' as const, key: item.id, item })),
    { kind: 'ellipsis' as const, key: '__ellipsis__' },
    ...list.slice(list.length - after).map((item) => ({ kind: 'item' as const, key: item.id, item })),
  ];
});

function handleClick(item: BreadcrumbItem, event: MouseEvent) {
  if (props.disabled || item.disabled || item.current) {
    event.preventDefault();
    return;
  }
  emit('itemClick', item);
}
</script>

<template>
  <nav
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? 'Breadcrumb'"
    class="magic-breadcrumbs"
  >
    <ol class="d-flex flex-wrap align-center ga-1 pa-0 ma-0" style="list-style: none">
      <li
        v-for="(entry, idx) in displayItems"
        :key="entry.key"
        class="d-inline-flex align-center ga-1"
      >
        <span v-if="idx > 0" class="text-medium-emphasis mx-1" aria-hidden="true">
          {{ separator }}
        </span>

        <span v-if="entry.kind === 'ellipsis'" class="text-medium-emphasis px-1">
          &hellip;
        </span>

        <component
          :is="entry.item.href && !disabled && !entry.item.disabled && !entry.item.current ? 'a' : 'button'"
          v-else-if="entry.item"
          :href="entry.item.href"
          :type="entry.item.href ? undefined : 'button'"
          :disabled="disabled || entry.item.disabled"
          :aria-current="entry.item.current ? 'page' : undefined"
          :class="[
            'd-inline-flex align-center ga-1 text-decoration-none bg-transparent border-0 pa-1',
            entry.item.current ? 'font-weight-bold text-high-emphasis' : `text-${mapColorIntentToVuetify(color)}`,
          ]"
          @click="(e: MouseEvent) => entry.item && handleClick(entry.item, e)"
        >
          <v-icon v-if="entry.item.icon" :icon="normalizeMdiIcon(entry.item.icon)" size="small" />
          <span>{{ entry.item.label }}</span>
        </component>
      </li>
    </ol>
  </nav>
</template>
