<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  MagicShowcaseCatalogProps as BaseShowcaseCatalogProps,
  MagicShowcaseItem,
  MagicShowcaseStatus,
} from '@mono-magic/atomic-design-interfaces';
import MagicBadge from '../../atoms/badge/MagicBadge.vue';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicChip from '../../atoms/chip/MagicChip.vue';
import MagicProgressIndicator from '../../atoms/progress-indicator/MagicProgressIndicator.vue';
import MagicCard from '../../molecules/card/MagicCard.vue';
import MagicSearchBar from '../../molecules/search-bar/MagicSearchBar.vue';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicShowcaseCatalog}, re-exporting
 * {@link BaseShowcaseCatalogProps} for category-filtered showcase grids.
 */
export type MagicShowcaseCatalogProps = BaseShowcaseCatalogProps;

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicShowcaseCatalogProps>(), {
  categories: undefined,
  selectedCategory: 'All',
  searchable: false,
  searchQuery: '',
  searchPlaceholder: 'Search showcases...',
  columns: 3,
  emptyMessage: 'No showcases match your filter.',
  size: 'md',
});

const emit = defineEmits<{
  /** Emitted when the active category filter chip changes. */
  categoryChange: [category: string];
  /** Emitted when the catalog search query updates or submits. */
  searchChange: [query: string];
  /** Emitted when a showcase card is clicked. */
  selectItem: [item: MagicShowcaseItem];
}>();

const activeCategory = ref(props.selectedCategory || 'All');
const query = ref(props.searchQuery);

watch(() => props.selectedCategory, (v) => { activeCategory.value = v || 'All'; });
watch(() => props.searchQuery, (v) => { query.value = v; });

const derivedCategories = computed(() => {
  const base = props.categories?.length
    ? [...props.categories]
    : Array.from(new Set(props.items.map((i) => i.category))).sort();
  return ['All', ...base.filter((c) => c !== 'All')];
});

const filteredItems = computed(() => {
  const q = query.value.trim().toLowerCase();
  return props.items.filter((item) => {
    const catMatch = activeCategory.value === 'All' || item.category === activeCategory.value;
    if (!catMatch) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      (item.packageName ?? '').toLowerCase().includes(q) ||
      (item.description ?? '').toLowerCase().includes(q)
    );
  });
});

const STATUS_COLOR: Readonly<Record<MagicShowcaseStatus, 'success' | 'warning' | 'error' | 'neutral'>> = {
  passing: 'success',
  warning: 'warning',
  failing: 'error',
  pending: 'neutral',
};

const gridCols = computed(() => Math.max(1, Math.min(4, props.columns)));

function selectCategory(cat: string) {
  activeCategory.value = cat;
  props.onCategoryChange?.(cat);
  emit('categoryChange', cat);
}

function handleSearch(val: string) {
  query.value = val;
  props.onSearchChange?.(val);
  emit('searchChange', val);
}
</script>

<template>
  <section
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? title ?? 'Showcase catalog'"
    class="magic-showcase-catalog d-flex flex-column ga-4"
  >
    <div v-if="title || subtitle || $slots.headerActions" class="d-flex flex-wrap justify-space-between align-center ga-3">
      <div>
        <h2 v-if="title" class="text-h5 font-weight-bold ma-0">{{ title }}</h2>
        <p v-if="subtitle" class="text-body-2 text-medium-emphasis ma-0 mt-1">{{ subtitle }}</p>
      </div>
      <slot name="headerActions" />
    </div>

    <div class="d-flex flex-wrap align-center justify-space-between ga-3">
      <MagicChip
        variant="selectable"
        :multiple="false"
        :chips="derivedCategories.map((c) => ({ id: c, label: c, selected: activeCategory === c }))"
        @selection-change="(ids: string[]) => selectCategory(ids[0] ?? 'All')"
      />

      <MagicSearchBar
        v-if="searchable"
        :query="query"
        :placeholder="searchPlaceholder"
        size="sm"
        submit-label="Filter"
        @update:query="handleSearch"
        @search="handleSearch"
      />
    </div>

    <div v-if="filteredItems.length === 0" class="text-center py-8 text-medium-emphasis">
      {{ emptyMessage }}
    </div>

    <div
      v-else
      class="d-grid ga-4"
      :style="{ display: 'grid', gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }"
    >
      <MagicCard
        v-for="item in filteredItems"
        :key="item.id"
        :test-id="`showcase-card-${item.id}`"
        :title="item.title"
        :subtitle="item.packageName ?? item.framework"
        :content="item.description"
        :chips="(item.tags ?? []).map((t) => ({ label: t }))"
        appearance="outlined"
        @click="() => { onSelectItem?.(item); emit('selectItem', item); }"
      >
        <div v-if="item.status" class="mb-2">
          <MagicBadge :content="item.status" :color="STATUS_COLOR[item.status]" />
        </div>

        <div v-if="item.metrics?.length" class="d-flex flex-column ga-2 mt-2">
          <div v-for="metric in item.metrics" :key="metric.label">
            <div class="d-flex justify-space-between text-caption">
              <span>{{ metric.label }}</span>
              <span class="font-weight-bold">{{ metric.value }}%</span>
            </div>
            <MagicProgressIndicator
              mode="determinate"
              :value="metric.value"
              :color="metric.threshold && metric.value < metric.threshold ? 'error' : 'success'"
              size="xs"
            />
          </div>
        </div>

        <template #footer>
          <slot name="cardFooter" :item="item">
            <MagicButton
              v-if="item.secondaryHref"
              :label="item.secondaryLabel ?? 'Details'"
              variant="text"
              size="sm"
              color="neutral"
              :href="item.secondaryHref"
            />
            <MagicButton
              v-if="item.primaryHref"
              :label="item.primaryLabel ?? 'Open'"
              variant="filled"
              size="sm"
              color="primary"
              :href="item.primaryHref"
            />
          </slot>
        </template>
      </MagicCard>
    </div>
  </section>
</template>
