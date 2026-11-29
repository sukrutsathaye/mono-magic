import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicDataTableColumn, MagicSortDirection } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicDataTable from './MagicDataTable.vue';

const COLUMNS: MagicDataTableColumn<Record<string, unknown>>[] = [
  { id: 'project', header: 'Project', accessorKey: 'project', sortable: true },
  { id: 'domain', header: 'Domain', accessorKey: 'domain', sortable: true },
  { id: 'lines', header: 'Lines %', accessorKey: 'lines', align: 'right', sortable: true },
];

const ROWS: Record<string, unknown>[] = [
  { id: 'react-mui', project: 'react-mui', domain: 'ui', lines: 96.0, owner: 'React Squad' },
  { id: 'ng-mat', project: 'ng-mat', domain: 'ui', lines: 96.4, owner: 'Angular Squad' },
  { id: 'vue-vuetify', project: 'vue-vuetify', domain: 'ui', lines: 93.3, owner: 'Vue Squad' },
  { id: 'ts-core', project: 'ts-core', domain: 'utils', lines: 98.2, owner: 'Core Platform' },
];

/**
 * `MagicDataTable` is a data-grid organism built on Vuetify 3's `v-table`, composing
 * `MagicSearchBar`, `MagicPagination`, `MagicCheckBox`, `MagicButton`, and
 * `MagicProgressIndicator` for client- or server-driven sorting, filtering, row selection,
 * and expandable detail rows.
 *
 * - **Composed Atoms & Molecules**: `MagicButton`, `MagicCheckBox`, `MagicProgressIndicator`, `MagicSearchBar`, `MagicPagination`.
 * - **Vuetify Primitives**: `v-table` (`density`, `fixed-header`).
 * - **Named Slots**: `#toolbar`, `#cell="{ row, column, index }"`, and `#expanded="{ row, index }"`.
 * - **References**:
 *   - [Material 3 Layout & Data Panes](https://m3.material.io/foundations/layout/applying-layout/pane-layouts)
 *   - [Vuetify 3 Tables (`v-table`)](https://vuetifyjs.com/en/components/tables/)
 */
const meta: Meta<typeof MagicDataTable> = {
  title: 'Organisms/DataTable',
  component: MagicDataTable,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicDataTable` combines Vuetify 3 `v-table` with integrated search filtering, multi-column sorting, checkbox row selection, expandable detail panels, indeterminate loading progress, and pagination.',
      },
    },
  },
  argTypes: {
    columns: {
      control: 'object',
      description: 'Column definitions specifying headers, `accessorKey`, alignment, width, and `sortable` flags (required).',
      table: { category: 'Content' },
    },
    rows: {
      control: 'object',
      description: 'Dataset records rendered inside the table body (required).',
      table: { category: 'Content' },
    },
    searchPlaceholder: {
      control: 'text',
      description: 'Placeholder text passed to the integrated `MagicSearchBar`.',
      table: { category: 'Content' },
    },
    emptyMessage: {
      control: 'text',
      description: 'Fallback message shown when zero rows match.',
      table: { category: 'Content' },
    },
    totalItems: {
      control: { type: 'number', min: 0 },
      description: 'Optional server-side total record count override for `MagicPagination`.',
      table: { category: 'Content' },
    },
    dense: {
      control: 'boolean',
      description: 'Switches `v-table` to compact row density.',
      table: { category: 'Appearance' },
    },
    striped: {
      control: 'boolean',
      description: 'Applies alternating subtle row background shading.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'neutral',
      ],
      description: 'Semantic Material 3 color intent.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    stickyHeader: {
      control: 'boolean',
      description: 'Pins table column headers during vertical scrolling.',
      table: { category: 'Layout' },
    },
    sortBy: {
      control: 'text',
      description: 'Controlled active sort column `id`.',
      table: { category: 'State' },
    },
    sortDirection: {
      control: 'select',
      options: ['asc', 'desc'],
      description: 'Controlled sort direction (`asc` or `desc`).',
      table: { category: 'State' },
    },
    searchQuery: {
      control: 'text',
      description: 'Controlled filter query string.',
      table: { category: 'State' },
    },
    page: {
      control: { type: 'number', min: 1 },
      description: 'Controlled 1-indexed active pagination page.',
      table: { category: 'State' },
    },
    pageSize: {
      control: { type: 'number', min: 1 },
      description: 'Rows displayed per page when `paginated` is true.',
      table: { category: 'State' },
    },
    selectedRowKeys: {
      control: 'object',
      description: 'Array of selected row key strings.',
      table: { category: 'State' },
    },
    expandedRowKeys: {
      control: 'object',
      description: 'Array of currently expanded row key strings.',
      table: { category: 'State' },
    },
    loading: {
      control: 'boolean',
      description: 'Renders an indeterminate `MagicProgressIndicator` bar above the table.',
      table: { category: 'State' },
    },
    searchable: {
      control: 'boolean',
      description: 'Displays the top toolbar `MagicSearchBar` filter.',
      table: { category: 'Behavior' },
    },
    paginated: {
      control: 'boolean',
      description: 'Displays the bottom `MagicPagination` bar and slices rows per page.',
      table: { category: 'Behavior' },
    },
    selectable: {
      control: 'boolean',
      description: 'Renders leading `MagicCheckBox` selection controls on each row.',
      table: { category: 'Behavior' },
    },
    expandable: {
      control: 'boolean',
      description: 'Renders leading expand/collapse icon buttons and `#expanded` detail rows.',
      table: { category: 'Behavior' },
    },
    rowKey: {
      control: false,
      description: 'Custom `(row, index) => string` key extractor function.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` attribute.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the data table wrapper (defaults to `"Data table"`).',
      table: { category: 'Accessibility' },
    },
    onSortChange: {
      action: 'sortChange',
      description: 'Emitted when a sortable column header is clicked.',
      table: { category: 'Events' },
    },
    onSearchChange: {
      action: 'searchChange',
      description: 'Emitted when the search filter query changes.',
      table: { category: 'Events' },
    },
    onPageChange: {
      action: 'pageChange',
      description: 'Emitted when the pagination page changes.',
      table: { category: 'Events' },
    },
    onSelectedRowKeysChange: {
      action: 'selectedRowKeysChange',
      description: 'Emitted when row selection checkboxes change.',
      table: { category: 'Events' },
    },
    onExpandedRowKeysChange: {
      action: 'expandedRowKeysChange',
      description: 'Emitted when expanded row keys change.',
      table: { category: 'Events' },
    },
    onRowClick: {
      action: 'rowClick',
      description: 'Emitted when a table row is clicked.',
      table: { category: 'Events' },
    },
    toolbar: {
      control: false,
      description: 'Trailing toolbar slot rendered beside the integrated search bar.',
      table: { category: 'Slots' },
    },
    cell: {
      control: false,
      description: 'Scoped slot (`{ row, column, index }`) for custom cell rendering.',
      table: { category: 'Slots' },
    },
    expanded: {
      control: false,
      description: 'Scoped slot (`{ row, index }`) rendered beneath expanded rows.',
      table: { category: 'Slots' },
    },
  },
  args: {
    columns: COLUMNS,
    rows: ROWS,
    searchable: true,
    paginated: true,
    pageSize: 5,
    selectable: true,
    expandable: true,
    dense: false,
    striped: false,
    stickyHeader: false,
    loading: false,
    emptyMessage: 'No records found.',
    color: 'primary',
    size: 'md',
    onSortChange: fn(),
    onSearchChange: fn(),
    onPageChange: fn(),
    onSelectedRowKeysChange: fn(),
    onExpandedRowKeysChange: fn(),
    onRowClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying column header sorting and row rendering.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Project/i }));
    await expect(canvas.getByText('react-mui')).toBeTruthy();
    await expect(args.onSortChange).toHaveBeenCalled();
  },
};

/**
 * Compares comfortable default layout against `dense`, `striped`, and `stickyHeader` presentation.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicDataTable },
    setup: () => ({ columns: COLUMNS, rows: ROWS }),
    template: `
      <div class="d-flex flex-column ga-5">
        <MagicDataTable :columns="columns" :rows="rows" searchable />
        <MagicDataTable :columns="columns" :rows="rows" dense striped sticky-header paginated :page-size="3" />
      </div>
    `,
  }),
};

/**
 * Contrasts compact minimal read-only tables (`size="sm"`) with full-featured paged configurations (`size="lg"`).
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicDataTable },
    setup: () => ({ columns: COLUMNS, rows: ROWS.slice(0, 3) }),
    template: `
      <div class="d-flex flex-column ga-5">
        <MagicDataTable :columns="columns" :rows="rows" dense size="sm" color="secondary" />
        <MagicDataTable :columns="columns" :rows="rows" selectable paginated :page-size="2" size="lg" color="tertiary" />
      </div>
    `,
  }),
};

/**
 * Stateful interactive table tracking live sorting, selected row keys, and expanded detail rows.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicDataTable },
    setup() {
      const selected = ref<string[]>(['react-mui']);
      const expanded = ref<string[]>(['vue-vuetify']);
      const sortBy = ref<string>('lines');
      const sortDirection = ref<MagicSortDirection>('desc');
      return { columns: COLUMNS, rows: ROWS, selected, expanded, sortBy, sortDirection };
    },
    template: `
      <div class="d-flex flex-column ga-3">
        <div class="text-caption text-medium-emphasis">
          Sort: <strong>{{ sortBy }} ({{ sortDirection }})</strong> ·
          Selected ({{ selected.length }}): <strong>{{ selected.join(', ') || 'none' }}</strong>
        </div>
        <MagicDataTable
          :columns="columns"
          :rows="rows"
          searchable
          selectable
          expandable
          :selected-row-keys="selected"
          :expanded-row-keys="expanded"
          :sort-by="sortBy"
          :sort-direction="sortDirection"
          @selected-row-keys-change="(k) => (selected = k)"
          @expanded-row-keys-change="(k) => (expanded = k)"
          @sort-change="(col, dir) => { sortBy = col; sortDirection = dir; }"
        >
          <template #expanded="{ row }">
            <div class="text-body-2">
              Maintainer Squad: <strong>{{ row.owner }}</strong> — Domain: <code>{{ row.domain }}</code>
            </div>
          </template>
        </MagicDataTable>
      </div>
    `,
  }),
};

/**
 * Showcases indeterminate `loading` progress bar while asynchronous data refreshes.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicDataTable },
    setup: () => ({ columns: COLUMNS, rows: ROWS.slice(0, 2) }),
    template: `<MagicDataTable :columns="columns" :rows="rows" loading searchable />`,
  }),
};

/**
 * Exercises 0-row `emptyMessage` state alongside single-page boundary datasets.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicDataTable },
    setup: () => ({ columns: COLUMNS, emptyRows: [] as Record<string, unknown>[] }),
    template: `
      <MagicDataTable
        :columns="columns"
        :rows="emptyRows"
        searchable
        empty-message="No coverage records match your active filter."
      />
    `,
  }),
};

/**
 * Exercises `#toolbar`, `#cell`, and `#expanded` named slots with custom formatting and actions.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicDataTable, MagicButton },
    setup: () => ({ columns: COLUMNS, rows: ROWS }),
    template: `
      <MagicDataTable
        :columns="columns"
        :rows="rows"
        searchable
        expandable
        :expanded-row-keys="['react-mui']"
        dense
      >
        <template #toolbar>
          <MagicButton label="Export CSV" size="sm" variant="tonal" leading-icon="download" />
        </template>
        <template #cell="{ row, column }">
          <span v-if="column.id === 'lines'" class="font-weight-bold text-success">
            {{ row.lines }}%
          </span>
          <span v-else>{{ row[column.id] }}</span>
        </template>
        <template #expanded="{ row }">
          <div class="d-flex justify-space-between align-center text-caption">
            <span>Package: <strong>@mono-magic/{{ row.project }}</strong></span>
            <span>Squad: {{ row.owner }}</span>
          </div>
        </template>
      </MagicDataTable>
    `,
  }),
};

/**
 * Verifies table borders, search toolbar, selection checkboxes, and pagination under the dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicDataTable },
    setup: () => ({ columns: COLUMNS, rows: ROWS }),
    template: `
      <MagicDataTable
        :columns="columns"
        :rows="rows"
        searchable
        selectable
        paginated
        :page-size="3"
        :selected-row-keys="['vue-vuetify']"
      />
    `,
  }),
};
