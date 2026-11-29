<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { PaginationMoleculeProps } from '@mono-magic/atomic-design-interfaces';
import {
  mapAtomicSizeToDensity,
  mapColorIntentToVuetify,
} from '../../theme';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicPagination}, extending {@link PaginationMoleculeProps}
 * with standard `v-model` page binding.
 */
export interface MagicPaginationProps extends PaginationMoleculeProps {
  /** Two-way `v-model` alias for the 1-indexed active `page`. */
  modelValue?: number;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicPaginationProps>(), {
  page: undefined,
  defaultPage: 1,
  modelValue: undefined,
  pageSize: 10,
  pageSizeOptions: () => [10, 25, 50],
  siblingCount: 1,
  boundaryCount: 1,
  showFirstLast: false,
  showPageSizeSelector: false,
  showTotalCount: false,
  variant: 'text',
  shape: 'rounded',
  color: 'primary',
  size: 'md',
  disabled: false,
});

const emit = defineEmits<{
  /** Emitted when the active 1-indexed page changes (`v-model`). */
  'update:modelValue': [page: number];
  /** Emitted when the active 1-indexed page changes (`v-model:page`). */
  'update:page': [page: number];
  /** Emitted when the user navigates to a new page. */
  pageChange: [page: number];
  /** Emitted when the user selects a new items-per-page size. */
  pageSizeChange: [pageSize: number];
}>();

const currentPage = ref<number>(props.modelValue ?? props.page ?? props.defaultPage);

watch(
  () => (props.modelValue !== undefined ? props.modelValue : props.page),
  (next) => {
    if (next !== undefined) {
      currentPage.value = next;
    }
  },
);

const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.totalItems / Math.max(1, props.pageSize))),
);

const rangeLabel = computed(() => {
  if (props.totalItems <= 0) return '0 of 0';
  const start = (currentPage.value - 1) * props.pageSize + 1;
  const end = Math.min(props.totalItems, currentPage.value * props.pageSize);
  return `${start}-${end} of ${props.totalItems}`;
});

function handlePageUpdate(next: number) {
  currentPage.value = next;
  emit('update:modelValue', next);
  emit('update:page', next);
  emit('pageChange', next);
}
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? 'Pagination'"
    class="magic-pagination d-flex flex-wrap align-center ga-3"
  >
    <span v-if="showTotalCount" class="text-caption text-medium-emphasis">
      {{ rangeLabel }}
    </span>

    <v-pagination
      :model-value="currentPage"
      :length="totalPages"
      :total-visible="siblingCount * 2 + boundaryCount * 2 + 1"
      :show-first-last-page="showFirstLast"
      :variant="variant === 'filled' ? 'flat' : variant"
      :rounded="shape === 'circular' ? 'circle' : 'lg'"
      :active-color="mapColorIntentToVuetify(color)"
      :density="mapAtomicSizeToDensity(size)"
      :disabled="disabled"
      @update:model-value="handlePageUpdate"
    />

    <select
      v-if="showPageSizeSelector"
      aria-label="Items per page"
      :value="pageSize"
      :disabled="disabled"
      class="pa-1 border rounded text-body-2"
      @change="(e) => emit('pageSizeChange', Number((e.target as HTMLSelectElement).value))"
    >
      <option v-for="opt in pageSizeOptions" :key="opt" :value="opt">
        {{ opt }} / page
      </option>
    </select>
  </div>
</template>
