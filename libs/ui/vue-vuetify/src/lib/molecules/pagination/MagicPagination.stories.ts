import { computed, ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicPagination from './MagicPagination.vue';

/**
 * `MagicPagination` wraps Vuetify 3's `v-pagination` with an optional live range summary
 * (`1-10 of 100`) and accessible items-per-page selector for paged lists and data tables.
 *
 * - **Vuetify Primitives**: `v-pagination` paired with accessible range text and native page-size `<select>`.
 * - **Variants & Shapes**: `text` / `outlined` / `filled` and `rounded` / `circular`.
 * - **Two-Way Binding**: Supports both `v-model` (`modelValue`) and `v-model:page`.
 * - **References**:
 *   - [Material 3 Navigation Guidelines](https://m3.material.io/foundations/navigation/understanding-navigation)
 *   - [Vuetify 3 Pagination (`v-pagination`)](https://vuetifyjs.com/en/components/paginations/)
 */
const meta: Meta<typeof MagicPagination> = {
  title: 'Molecules/Pagination',
  component: MagicPagination,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicPagination` derives page counts automatically from `totalItems` and `pageSize`, wrapping Vuetify 3 `v-pagination` with optional first/last jump buttons, item range counters, and page-size selection.',
      },
    },
  },
  argTypes: {
    totalItems: {
      control: { type: 'number', min: 0 },
      description: 'Total record count across all pages (required).',
      table: { category: 'Content' },
    },
    pageSizeOptions: {
      control: 'object',
      description: 'Selectable items-per-page presets when `showPageSizeSelector` is enabled.',
      table: { category: 'Content' },
    },
    variant: {
      control: 'select',
      options: ['text', 'outlined', 'filled'],
      description: 'Visual emphasis style for pagination page buttons.',
      table: { category: 'Appearance' },
    },
    shape: {
      control: 'select',
      options: ['rounded', 'circular'],
      description: 'Page button corner geometry (`rounded` or `circular`).',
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
      description: 'Semantic Material 3 active page indicator color.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic density preset mapped to Vuetify pagination density.',
      table: { category: 'Appearance' },
    },
    page: {
      control: { type: 'number', min: 1 },
      description: 'Controlled 1-indexed active page (`v-model:page`).',
      table: { category: 'State' },
    },
    defaultPage: {
      control: { type: 'number', min: 1 },
      description: 'Initial 1-indexed page when uncontrolled.',
      table: { category: 'State' },
    },
    modelValue: {
      control: { type: 'number', min: 1 },
      description: 'Two-way `v-model` alias for `page`.',
      table: { category: 'State' },
    },
    pageSize: {
      control: { type: 'number', min: 1 },
      description: 'Number of items displayed per page.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all pagination buttons and the page-size selector.',
      table: { category: 'State' },
    },
    siblingCount: {
      control: { type: 'number', min: 0, max: 5 },
      description: 'Number of sibling page buttons shown around the current page.',
      table: { category: 'Behavior' },
    },
    boundaryCount: {
      control: { type: 'number', min: 0, max: 5 },
      description: 'Number of boundary page buttons shown at the start and end.',
      table: { category: 'Behavior' },
    },
    showFirstLast: {
      control: 'boolean',
      description: 'Displays jump-to-first and jump-to-last page buttons.',
      table: { category: 'Behavior' },
    },
    showPageSizeSelector: {
      control: 'boolean',
      description: 'Renders an accessible items-per-page dropdown selector.',
      table: { category: 'Behavior' },
    },
    showTotalCount: {
      control: 'boolean',
      description: 'Displays a `start-end of totalItems` range summary.',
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
      description: 'Accessible navigation landmark label (defaults to `"Pagination"`).',
      table: { category: 'Accessibility' },
    },
    onPageChange: {
      action: 'pageChange',
      description: 'Emitted when the active 1-indexed page changes.',
      table: { category: 'Events' },
    },
    onPageSizeChange: {
      action: 'pageSizeChange',
      description: 'Emitted when the items-per-page option changes.',
      table: { category: 'Events' },
    },
  },
  args: {
    totalItems: 100,
    pageSize: 10,
    page: 2,
    siblingCount: 1,
    boundaryCount: 1,
    showTotalCount: true,
    showFirstLast: true,
    showPageSizeSelector: false,
    variant: 'outlined',
    shape: 'rounded',
    color: 'primary',
    size: 'md',
    disabled: false,
    onPageChange: fn(),
    onPageSizeChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Reactive `v-model:page` playground with automated page navigation verification.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicPagination },
    setup() {
      const currentPage = ref<number>(args.page ?? 2);
      watch(
        () => args.page,
        (next) => {
          if (next !== undefined) currentPage.value = next;
        },
      );
      return { args, currentPage };
    },
    template: `<MagicPagination v-bind="args" v-model:page="currentPage" />`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Goto Page 3' }));
    await expect(args.onPageChange).toHaveBeenCalledWith(3);
  },
};

/**
 * Stacked comparison of `text`, `outlined`, and `filled` variants across `rounded` and `circular` shapes.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicPagination },
    template: `
      <div class="d-flex flex-column ga-4">
        <MagicPagination :total-items="60" :page="2" variant="text" shape="rounded" show-total-count />
        <MagicPagination :total-items="60" :page="2" variant="outlined" shape="rounded" show-first-last />
        <MagicPagination :total-items="60" :page="2" variant="filled" shape="circular" show-first-last show-total-count />
      </div>
    `,
  }),
};

/**
 * Exercises `AtomicSize` density presets (`xs`..`xl`) and semantic active-page `ColorIntent` tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicPagination },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicPagination :total-items="50" :page="2" size="xs" color="primary" variant="outlined" />
        <MagicPagination :total-items="50" :page="2" size="sm" color="secondary" variant="outlined" />
        <MagicPagination :total-items="50" :page="2" size="md" color="tertiary" variant="filled" shape="circular" />
        <MagicPagination :total-items="50" :page="2" size="lg" color="success" variant="filled" />
        <MagicPagination :total-items="50" :page="2" size="xl" color="error" variant="outlined" />
      </div>
    `,
  }),
};

/**
 * Stateful interactive explorer coordinating `v-model:page` and `pageSize` changes with live dataset slicing.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicPagination },
    setup() {
      const totalItems = 95;
      const page = ref(1);
      const pageSize = ref(10);
      const onSizeChange = (nextSize: number) => {
        pageSize.value = nextSize;
        page.value = 1;
      };
      const visibleSlice = computed(() => {
        const start = (page.value - 1) * pageSize.value + 1;
        const end = Math.min(totalItems, page.value * pageSize.value);
        return `Showing rows #${start} through #${end}`;
      });
      return { totalItems, page, pageSize, onSizeChange, visibleSlice };
    },
    template: `
      <div class="d-flex flex-column ga-3">
        <div class="pa-3 border rounded text-body-2">
          <strong>Page {{ page }}</strong> ({{ pageSize }} items/page) — {{ visibleSlice }}
        </div>
        <MagicPagination
          v-model:page="page"
          :total-items="totalItems"
          :page-size="pageSize"
          variant="outlined"
          show-first-last
          show-total-count
          show-page-size-selector
          @page-size-change="onSizeChange"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates muted `disabled` state across buttons, first/last jumps, and page-size selector.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicPagination },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicPagination
          :total-items="100"
          :page="3"
          variant="outlined"
          show-first-last
          show-total-count
          show-page-size-selector
          disabled
        />
        <MagicPagination
          :total-items="100"
          :page="1"
          variant="filled"
          shape="circular"
          disabled
        />
      </div>
    `,
  }),
};

/**
 * Exercises 0-item empty range (`0 of 0`), single-page datasets, and 2,500-item high-page-count truncation.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicPagination },
    template: `
      <div class="d-flex flex-column ga-4">
        <MagicPagination :total-items="0" :page="1" show-total-count variant="outlined" />
        <MagicPagination :total-items="6" :page-size="10" :page="1" show-total-count variant="outlined" />
        <MagicPagination
          :total-items="2500"
          :page-size="25"
          :page="42"
          :sibling-count="2"
          :boundary-count="1"
          show-first-last
          show-total-count
          variant="filled"
        />
      </div>
    `,
  }),
};

/**
 * Composes `MagicPagination` inside a full-featured audit log footer toolbar.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicPagination },
    setup() {
      const page = ref(2);
      const pageSize = ref(25);
      return { page, pageSize };
    },
    template: `
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 pa-3 border rounded">
        <span class="text-body-2 font-weight-medium">Audit Events Directory</span>
        <MagicPagination
          v-model:page="page"
          :total-items="240"
          :page-size="pageSize"
          :page-size-options="[10, 25, 50, 100]"
          variant="outlined"
          size="sm"
          show-first-last
          show-total-count
          show-page-size-selector
          @page-size-change="(s) => { pageSize = s; page = 1; }"
        />
      </div>
    `,
  }),
};

/**
 * Verifies contrast and active-page legibility across pagination styles under the dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicPagination },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicPagination :total-items="120" :page="2" variant="outlined" color="primary" show-total-count show-first-last />
        <MagicPagination :total-items="120" :page="4" variant="filled" shape="circular" color="secondary" show-total-count />
      </div>
    `,
  }),
};
