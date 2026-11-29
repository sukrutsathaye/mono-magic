import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import type { MagicDataTableColumn } from '@mono-magic/atomic-design-interfaces';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicDataTable from './MagicDataTable.svelte';

const COLUMNS: readonly MagicDataTableColumn<Record<string, unknown>>[] = [
  { id: 'name', header: 'Library', accessorKey: 'name', sortable: true },
  { id: 'framework', header: 'Framework', accessorKey: 'framework', sortable: true },
  { id: 'stories', header: 'Stories', accessorKey: 'stories', align: 'center' },
  { id: 'coverage', header: 'Coverage', accessorKey: 'coverage', align: 'right' },
];

const ROWS: readonly Record<string, unknown>[] = [
  { id: 'react', name: 'react-mui', framework: 'React 19 + MUI v9', stories: 248, coverage: '94%' },
  { id: 'svelte', name: 'svelte-tw', framework: 'Svelte 5 + Tailwind v4', stories: 248, coverage: '97%' },
  { id: 'vue', name: 'vue-vuetify', framework: 'Vue 3.5 + Vuetify 3', stories: 248, coverage: '95%' },
  { id: 'ng', name: 'ng-mat', framework: 'Angular 22 + Material', stories: 248, coverage: '93%' },
];

/**
 * `MagicDataTable` is a composite data-grid organism integrating `MagicSearchBar` filtering,
 * `MagicPagination` footer controls, `MagicCheckBox` multi-row selection, `MagicProgressIndicator`
 * indeterminate loading bars, sortable column headers, expandable detail rows, and Svelte 5
 * `cellSlot` / `expandedRowSlot` snippets styled with Material 3 Tailwind CSS v4 tokens.
 *
 * - **Composed Atoms & Molecules**: `MagicCheckBox`, `MagicProgressIndicator`, `MagicSearchBar`, `MagicPagination`.
 * - **Capabilities**: Client-side/controlled search, sorting, pagination, selection, row expansion, `dense`, `striped`, `stickyHeader`.
 * - **References**:
 *   - [Material 3 Data Tables](https://m3.material.io/components/lists/overview)
 *   - [Svelte 5 Generics & Snippets](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicDataTable> = {
  title: 'Organisms/DataTable',
  component: MagicDataTable,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicDataTable` orchestrates `MagicSearchBar`, `MagicCheckBox`, `MagicProgressIndicator`, and `MagicPagination` into a sortable, filterable, selectable, and expandable data grid.',
      },
    },
  },
  argTypes: {
    columns: {
      control: 'object',
      description: 'Column definitions (`id`, `header`, `accessorKey`, `sortable`, `align`, `width`).',
      table: { category: 'Content' },
    },
    rows: {
      control: 'object',
      description: 'Dataset of row records rendered in `<tbody>`.',
      table: { category: 'Content' },
    },
    emptyMessage: {
      control: 'text',
      description: 'Fallback message shown when zero rows match or `rows` is empty.',
      table: { category: 'Content' },
    },
    searchPlaceholder: {
      control: 'text',
      description: 'Placeholder forwarded to the embedded `MagicSearchBar`.',
      table: { category: 'Content' },
    },
    striped: {
      control: 'boolean',
      description: 'Applies alternating zebra-stripe backgrounds on odd rows.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent forwarded to loading indicators.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token recorded on `data-size`.',
      table: { category: 'Appearance' },
    },
    dense: {
      control: 'boolean',
      description: 'Compacts vertical cell padding for high-density data views.',
      table: { category: 'Layout' },
    },
    stickyHeader: {
      control: 'boolean',
      description: 'Pins `<thead>` (`sticky top-0`) during vertical container scrolling.',
      table: { category: 'Layout' },
    },
    searchable: {
      control: 'boolean',
      description: 'Renders the top `MagicSearchBar` filter toolbar.',
      table: { category: 'Behavior' },
    },
    paginated: {
      control: 'boolean',
      description: 'Slices rows by `pageSize` and renders `MagicPagination` below the table.',
      table: { category: 'Behavior' },
    },
    selectable: {
      control: 'boolean',
      description: 'Renders leading `MagicCheckBox` selection controls on each row.',
      table: { category: 'Behavior' },
    },
    expandable: {
      control: 'boolean',
      description: 'Renders row disclosure toggles (`▸`/`▾`) for inline detail rows.',
      table: { category: 'Behavior' },
    },
    pageSize: {
      control: 'number',
      description: 'Number of rows displayed per page when `paginated` is true.',
      table: { category: 'Behavior' },
    },
    totalItems: {
      control: 'number',
      description: 'Optional server-side total row count override for `MagicPagination`.',
      table: { category: 'Content' },
    },
    sortBy: {
      control: 'text',
      description: 'Active sorted column `id` (`$bindable`).',
      table: { category: 'State' },
    },
    sortDirection: {
      control: 'select',
      options: ['asc', 'desc'],
      description: 'Active sort direction (`$bindable`).',
      table: { category: 'State' },
    },
    searchQuery: {
      control: 'text',
      description: 'Current search query text (`$bindable`).',
      table: { category: 'State' },
    },
    page: {
      control: 'number',
      description: 'Active 1-indexed page number (`$bindable`).',
      table: { category: 'State' },
    },
    selectedRowKeys: {
      control: 'object',
      description: 'Array of selected row keys (`$bindable`).',
      table: { category: 'State' },
    },
    expandedRowKeys: {
      control: 'object',
      description: 'Array of expanded row keys (`$bindable`).',
      table: { category: 'State' },
    },
    loading: {
      control: 'boolean',
      description: 'Displays an indeterminate `MagicProgressIndicator` bar above the table.',
      table: { category: 'State' },
    },
    rowKey: {
      control: false,
      description: 'Optional custom `(row, index) => string` key extractor.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the root wrapper.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for sort, select, expand, search, and pager.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label applied to the `<table>` element.',
      table: { category: 'Accessibility' },
    },
    onSortChange: {
      action: 'onSortChange',
      description: 'Fired with `(columnId, direction)` when a sortable header is clicked.',
      table: { category: 'Events' },
    },
    onSearchChange: {
      action: 'onSearchChange',
      description: 'Fired with `(query)` when the embedded `MagicSearchBar` updates.',
      table: { category: 'Events' },
    },
    onPageChange: {
      action: 'onPageChange',
      description: 'Fired with `(page)` when `MagicPagination` changes page.',
      table: { category: 'Events' },
    },
    onSelectedRowKeysChange: {
      action: 'onSelectedRowKeysChange',
      description: 'Fired with `(selectedKeys)` when row checkboxes toggle.',
      table: { category: 'Events' },
    },
    onExpandedRowKeysChange: {
      action: 'onExpandedRowKeysChange',
      description: 'Fired with `(expandedKeys)` when row disclosure buttons toggle.',
      table: { category: 'Events' },
    },
    cellSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet<[Row, MagicDataTableColumn<Row>, number]>` for custom cell rendering.',
      table: { category: 'Slots' },
    },
    expandedRowSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet<[Row, number]>` rendered inside expanded rows.',
      table: { category: 'Slots' },
    },
  },
  args: {
    columns: COLUMNS,
    rows: ROWS,
    searchable: true,
    selectable: true,
    expandable: true,
    paginated: true,
    pageSize: 3,
    striped: true,
    dense: false,
    stickyHeader: false,
    loading: false,
    color: 'primary',
    size: 'md',
    onSortChange: fn(),
    onSearchChange: fn(),
    onPageChange: fn(),
    onSelectedRowKeysChange: fn(),
    onExpandedRowKeysChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying sortable column header activation and `onSortChange` callback.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-data-table-sort-name'));
    await expect(args.onSortChange).toHaveBeenCalledWith('name', 'asc');
  },
};

/**
 * Compares comfortable striped tables with search/pagination against compact `dense` read-only grids.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDataTable,
      layout: 'column',
      items: [
        {
          label: 'Full-Featured Striped Grid (Search + Select + Expand + Paginate)',
          props: {
            testId: 'dt-var-full',
            columns: COLUMNS,
            rows: ROWS,
            searchable: true,
            selectable: true,
            expandable: true,
            paginated: true,
            pageSize: 2,
            striped: true,
          },
        },
        {
          label: 'Compact Dense Grid (Minimal Chrome)',
          props: {
            testId: 'dt-var-dense',
            columns: COLUMNS,
            rows: ROWS,
            dense: true,
            striped: false,
            stickyHeader: true,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `AtomicSize` tokens (`sm`, `md`, `lg`) and semantic `ColorIntent` accents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDataTable,
      layout: 'column',
      items: [
        {
          label: 'Compact SM + Secondary Accent',
          props: { testId: 'dt-sz-sm', columns: COLUMNS, rows: ROWS.slice(0, 2), dense: true, size: 'sm', color: 'secondary' },
        },
        {
          label: 'Spacious LG + Tertiary Accent + Selected Row',
          props: {
            testId: 'dt-sz-lg',
            columns: COLUMNS,
            rows: ROWS.slice(0, 2),
            selectable: true,
            selectedRowKeys: ['svelte'],
            size: 'lg',
            color: 'tertiary',
          },
        },
      ],
    },
  }),
};

/**
 * Tests column sorting, row checkbox selection, and inline detail row expansion deterministically.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-data-table-interactive',
    columns: COLUMNS,
    rows: ROWS,
    searchable: true,
    selectable: true,
    expandable: true,
    paginated: false,
    onSortChange: fn(),
    onSelectedRowKeysChange: fn(),
    onExpandedRowKeysChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-data-table-interactive-sort-framework'));
    await expect(args.onSortChange).toHaveBeenCalledWith('framework', 'asc');
    await userEvent.click(canvas.getByTestId('magic-data-table-interactive-expand-svelte'));
    await expect(args.onExpandedRowKeysChange).toHaveBeenCalledWith(['svelte']);
    await expect(canvas.getByTestId('magic-data-table-interactive-expanded-svelte')).toBeVisible();
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row svelte' }));
    await expect(args.onSelectedRowKeysChange).toHaveBeenCalledWith(['svelte']);
  },
};

/**
 * Showcases the indeterminate `MagicProgressIndicator` loading state during async data fetches.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDataTable,
      layout: 'column',
      items: [
        {
          label: 'Loading Dataset Refresh (Primary Progress Bar)',
          props: {
            testId: 'dt-loading-rows',
            columns: COLUMNS,
            rows: ROWS.slice(0, 2),
            loading: true,
            color: 'primary',
          },
        },
        {
          label: 'Initial Empty Fetch Loading',
          props: {
            testId: 'dt-loading-empty',
            columns: COLUMNS,
            rows: [],
            loading: true,
            emptyMessage: 'Fetching workspace telemetry...',
            color: 'secondary',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises empty datasets, zero-match search queries, and custom `emptyMessage` copy.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDataTable,
      layout: 'column',
      items: [
        {
          label: 'Zero Records Empty State',
          props: {
            testId: 'dt-edge-empty',
            columns: COLUMNS,
            rows: [],
            emptyMessage: 'No UI libraries registered in this workspace.',
          },
        },
        {
          label: 'Unmatched Search Filter Query',
          props: {
            testId: 'dt-edge-no-match',
            columns: COLUMNS,
            rows: ROWS,
            searchable: true,
            searchQuery: 'fortran-gtk',
            emptyMessage: 'No libraries matched "fortran-gtk".',
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom Svelte 5 `cellSlot` pill badges and `expandedRowSlot` detail drawers.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDataTable,
      layout: 'column',
      items: [
        {
          label: 'Custom cellSlot Badges & expandedRowSlot Inspector',
          props: {
            testId: 'dt-slots',
            columns: COLUMNS,
            rows: ROWS.slice(0, 3),
            expandable: true,
            expandedRowKeys: ['svelte'],
            striped: true,
            cellSlot: createRawSnippet<[Record<string, unknown>, MagicDataTableColumn<Record<string, unknown>>, number]>(
              (row, col) => ({
                render: () => {
                  const key = col().accessorKey ?? col().id;
                  const val = String(row()[key] ?? '');
                  return col().id === 'coverage'
                    ? `<span class="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">${val}</span>`
                    : `<span>${val}</span>`;
                },
              }),
            ),
            expandedRowSlot: createRawSnippet<[Record<string, unknown>, number]>((row) => ({
              render: () =>
                `<div class="flex flex-wrap items-center justify-between gap-2 text-xs"><span><strong>Package:</strong> <code>@mono-magic/${String(row()['name'] ?? '')}</code></span><span class="text-emerald-600 dark:text-emerald-400">✓ Visual baselines verified</span></div>`,
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies header surface contrast, row hover/selection highlights, and pagination borders in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDataTable,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'dt-dark',
            columns: COLUMNS,
            rows: ROWS,
            searchable: true,
            selectable: true,
            expandable: true,
            selectedRowKeys: ['svelte'],
            expandedRowKeys: ['svelte'],
            paginated: true,
            pageSize: 3,
            striped: true,
          },
        },
      ],
    },
  }),
};
