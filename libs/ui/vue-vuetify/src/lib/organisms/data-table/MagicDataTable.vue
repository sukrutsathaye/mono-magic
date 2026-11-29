<script setup lang="ts" generic="T extends Record<string, unknown> = Record<string, unknown>">
import { computed, ref, watch } from 'vue';
import type {
  DataTableOrganismProps,
  MagicDataTableColumn,
  MagicSortDirection,
} from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicCheckBox from '../../atoms/check-box/MagicCheckBox.vue';
import MagicProgressIndicator from '../../atoms/progress-indicator/MagicProgressIndicator.vue';
import MagicPagination from '../../molecules/pagination/MagicPagination.vue';
import MagicSearchBar from '../../molecules/search-bar/MagicSearchBar.vue';

/**
 * Vue 3 / Vuetify 3 props for {@link MagicDataTable}, extending {@link DataTableOrganismProps}
 * with striped row shading and sticky header scrolling options.
 */
export interface MagicDataTableProps<R extends Record<string, unknown> = Record<string, unknown>>
  extends DataTableOrganismProps<R> {
  /** Applies alternating row shading when true. */
  striped?: boolean;
  /** Pins the table header during vertical scroll when true. */
  stickyHeader?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MagicDataTableProps<T>>(), {
  sortBy: undefined,
  sortDirection: 'asc',
  searchable: false,
  searchQuery: '',
  searchPlaceholder: 'Filter rows...',
  paginated: false,
  page: 1,
  pageSize: 10,
  totalItems: undefined,
  selectable: false,
  selectedRowKeys: () => [],
  expandable: false,
  expandedRowKeys: () => [],
  loading: false,
  emptyMessage: 'No records found.',
  dense: false,
  striped: false,
  stickyHeader: false,
  color: 'primary',
  size: 'md',
});

const emit = defineEmits<{
  /** Emitted when a sortable column header toggles sort column or direction. */
  sortChange: [columnId: string, direction: MagicSortDirection];
  /** Emitted when the integrated search bar query updates or submits. */
  searchChange: [query: string];
  /** Emitted when the active pagination page changes. */
  pageChange: [page: number];
  /** Emitted when row selection checkboxes change the selected key set. */
  selectedRowKeysChange: [keys: string[]];
  /** Emitted when a row expansion toggle updates the expanded key set. */
  expandedRowKeysChange: [keys: string[]];
  /** Emitted when a table body row is clicked. */
  rowClick: [row: T, index: number];
}>();

const internalSearch = ref(props.searchQuery);
const internalSortBy = ref<string | undefined>(props.sortBy);
const internalSortDir = ref<MagicSortDirection>(props.sortDirection);
const internalPage = ref(props.page);
const internalSelected = ref<string[]>([...props.selectedRowKeys]);
const internalExpanded = ref<string[]>([...props.expandedRowKeys]);

watch(() => props.searchQuery, (v) => { internalSearch.value = v; });
watch(() => props.sortBy, (v) => { internalSortBy.value = v; });
watch(() => props.sortDirection, (v) => { internalSortDir.value = v; });
watch(() => props.page, (v) => { internalPage.value = v; });
watch(() => props.selectedRowKeys, (v) => { internalSelected.value = [...v]; });
watch(() => props.expandedRowKeys, (v) => { internalExpanded.value = [...v]; });

function getRowKey(row: T, index: number): string {
  if (props.rowKey) return props.rowKey(row, index);
  const id = row['id'];
  return id !== undefined ? String(id) : String(index);
}

const filteredRows = computed(() => {
  const q = internalSearch.value.trim().toLowerCase();
  if (!q) return [...props.rows];
  return props.rows.filter((row) =>
    props.columns.some((col) => {
      const val = row[col.accessorKey ?? col.id];
      return val !== undefined && val !== null && String(val).toLowerCase().includes(q);
    }),
  );
});

const sortedRows = computed(() => {
  const colId = internalSortBy.value;
  if (!colId) return filteredRows.value;
  const col = props.columns.find((c) => c.id === colId);
  const key = col?.accessorKey ?? colId;
  const dir = internalSortDir.value === 'desc' ? -1 : 1;
  return [...filteredRows.value].sort((a, b) => {
    const va = a[key];
    const vb = b[key];
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
    return String(va ?? '').localeCompare(String(vb ?? '')) * dir;
  });
});

const pagedRows = computed(() => {
  if (!props.paginated) return sortedRows.value;
  const start = (internalPage.value - 1) * props.pageSize;
  return sortedRows.value.slice(start, start + props.pageSize);
});

function toggleSort(col: MagicDataTableColumn<T>) {
  if (!col.sortable) return;
  const nextDir: MagicSortDirection =
    internalSortBy.value === col.id && internalSortDir.value === 'asc' ? 'desc' : 'asc';
  internalSortBy.value = col.id;
  internalSortDir.value = nextDir;
  props.onSortChange?.(col.id, nextDir);
  emit('sortChange', col.id, nextDir);
}

function toggleSelect(key: string, checked: boolean) {
  const next = checked
    ? [...new Set([...internalSelected.value, key])]
    : internalSelected.value.filter((k) => k !== key);
  internalSelected.value = next;
  props.onSelectedRowKeysChange?.(next);
  emit('selectedRowKeysChange', next);
}

function toggleExpand(key: string) {
  const exists = internalExpanded.value.includes(key);
  const next = exists
    ? internalExpanded.value.filter((k) => k !== key)
    : [...internalExpanded.value, key];
  internalExpanded.value = next;
  props.onExpandedRowKeysChange?.(next);
  emit('expandedRowKeysChange', next);
}
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id"
    :data-testid="testId"
    :aria-label="ariaLabel ?? 'Data table'"
    class="magic-data-table border rounded"
  >
    <div v-if="searchable || $slots.toolbar" class="d-flex flex-wrap align-center justify-space-between ga-3 pa-3 border-b">
      <MagicSearchBar
        v-if="searchable"
        :query="internalSearch"
        :placeholder="searchPlaceholder"
        size="sm"
        submit-label="Filter"
        @update:query="(q) => { internalSearch = q; internalPage = 1; onSearchChange?.(q); emit('searchChange', q); }"
        @search="(q) => { internalSearch = q; internalPage = 1; onSearchChange?.(q); emit('searchChange', q); }"
      />
      <slot name="toolbar" />
    </div>

    <MagicProgressIndicator v-if="loading" mode="indeterminate" size="xs" />

    <v-table :density="dense ? 'compact' : 'default'" :fixed-header="stickyHeader">
      <thead>
        <tr>
          <th v-if="expandable" style="width: 48px" />
          <th v-if="selectable" style="width: 48px" />
          <th
            v-for="col in columns"
            :key="col.id"
            :class="[col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left']"
            :style="col.width ? { width: typeof col.width === 'number' ? `${col.width}px` : col.width } : undefined"
          >
            <button
              v-if="col.sortable"
              type="button"
              class="bg-transparent border-0 font-weight-bold d-inline-flex align-center ga-1 cursor-pointer"
              @click="toggleSort(col)"
            >
              <span>{{ col.header }}</span>
              <span v-if="internalSortBy === col.id">{{ internalSortDir === 'asc' ? '▲' : '▼' }}</span>
            </button>
            <span v-else class="font-weight-bold">{{ col.header }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="pagedRows.length === 0">
          <td :colspan="columns.length + (expandable ? 1 : 0) + (selectable ? 1 : 0)" class="text-center py-6 text-medium-emphasis">
            {{ emptyMessage }}
          </td>
        </tr>
        <template v-for="(row, idx) in pagedRows" :key="getRowKey(row, idx)">
          <tr
            :class="[striped && idx % 2 === 1 ? 'bg-grey-lighten-5' : '']"
            @click="() => { onRowClick?.(row, idx); emit('rowClick', row, idx); }"
          >
            <td v-if="expandable">
              <MagicButton
                kind="icon"
                variant="text"
                size="xs"
                label=""
                :leading-icon="internalExpanded.includes(getRowKey(row, idx)) ? 'expand_less' : 'expand_more'"
                :aria-label="`Expand row ${getRowKey(row, idx)}`"
                @click.stop="toggleExpand(getRowKey(row, idx))"
              />
            </td>
            <td v-if="selectable" @click.stop>
              <MagicCheckBox
                :checked="internalSelected.includes(getRowKey(row, idx))"
                :aria-label="`Select row ${getRowKey(row, idx)}`"
                @update:checked="(v: boolean) => toggleSelect(getRowKey(row, idx), v)"
              />
            </td>
            <td
              v-for="col in columns"
              :key="col.id"
              :class="[col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left']"
            >
              <slot name="cell" :row="row" :column="col" :index="idx">
                {{ row[col.accessorKey ?? col.id] ?? '' }}
              </slot>
            </td>
          </tr>
          <tr v-if="expandable && internalExpanded.includes(getRowKey(row, idx))">
            <td :colspan="columns.length + (expandable ? 1 : 0) + (selectable ? 1 : 0)" class="pa-3">
              <slot name="expanded" :row="row" :index="idx" />
            </td>
          </tr>
        </template>
      </tbody>
    </v-table>

    <div v-if="paginated" class="pa-3 border-t d-flex justify-end">
      <MagicPagination
        :page="internalPage"
        :page-size="pageSize"
        :total-items="totalItems ?? filteredRows.length"
        show-total-count
        size="sm"
        @page-change="(p) => { internalPage = p; onPageChange?.(p); emit('pageChange', p); }"
      />
    </div>
  </div>
</template>
