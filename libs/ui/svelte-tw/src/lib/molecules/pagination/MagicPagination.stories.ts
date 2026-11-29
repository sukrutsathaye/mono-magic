import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicPagination from './MagicPagination.svelte';

/**
 * `MagicPagination` renders an accessible `<nav>` pagination bar with Material 3 Tailwind CSS v4
 * semantic color tokens, boundary/sibling ellipsis truncation, optional first/last jump buttons,
 * live item-range summary, and an integrated page-size `<select>`.
 *
 * - **Variants & Shapes**: `text`, `outlined`, `filled` across `rounded` and `circular` buttons.
 * - **Truncation**: Configurable `siblingCount` and `boundaryCount` with automatic `…` ellipses.
 * - **References**:
 *   - [Material 3 Navigation](https://m3.material.io/components/navigation-bar/overview)
 *   - [Svelte 5 `$bindable` Props](https://svelte.dev/docs/svelte/$bindable)
 */
const meta: Meta<typeof MagicPagination> = {
  title: 'Molecules/Pagination',
  component: MagicPagination,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicPagination` provides controlled and uncontrolled page navigation with boundary/sibling ellipsis truncation, range summaries, and page-size selection styled with Material 3 Tailwind CSS v4 tokens.',
      },
    },
  },
  argTypes: {
    totalItems: {
      control: 'number',
      description: 'Total number of items across all pages.',
      table: { category: 'Content' },
    },
    page: {
      control: 'number',
      description: 'Controlled 1-indexed active page (`$bindable`).',
      table: { category: 'State' },
    },
    defaultPage: {
      control: 'number',
      description: 'Initial 1-indexed active page when uncontrolled.',
      table: { category: 'State' },
    },
    pageSize: {
      control: 'number',
      description: 'Number of items displayed per page (`$bindable`).',
      table: { category: 'Behavior' },
    },
    pageSizeOptions: {
      control: 'object',
      description: 'Selectable page-size presets when `showPageSizeSelector` is enabled.',
      table: { category: 'Content' },
    },
    siblingCount: {
      control: 'number',
      description: 'Number of adjacent page buttons shown on each side of the active page.',
      table: { category: 'Behavior' },
    },
    boundaryCount: {
      control: 'number',
      description: 'Number of pinned page buttons always visible at the start and end.',
      table: { category: 'Behavior' },
    },
    showFirstLast: {
      control: 'boolean',
      description: 'Displays quick-jump First (`«`) and Last (`»`) buttons.',
      table: { category: 'Layout' },
    },
    showPageSizeSelector: {
      control: 'boolean',
      description: 'Displays an inline `<select>` control for changing `pageSize`.',
      table: { category: 'Layout' },
    },
    showTotalCount: {
      control: 'boolean',
      description: 'Displays the `"start-end of total"` item count summary.',
      table: { category: 'Content' },
    },
    variant: {
      control: 'select',
      options: ['text', 'outlined', 'filled'],
      description: 'Visual button emphasis style.',
      table: { category: 'Appearance' },
    },
    shape: {
      control: 'select',
      options: ['rounded', 'circular'],
      description: 'Corner geometry of page and arrow buttons.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent for the active page indicator.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size preset.',
      table: { category: 'Appearance' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all page navigation buttons and the page-size selector.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the `<nav>` element.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the pagination `<nav>` landmark.',
      table: { category: 'Accessibility' },
    },
    onpagechange: {
      action: 'onpagechange',
      description: 'Fired with the next 1-indexed page number on navigation.',
      table: { category: 'Events' },
    },
    onpagesizechange: {
      action: 'onpagesizechange',
      description: 'Fired with the newly chosen numeric page size.',
      table: { category: 'Events' },
    },
  },
  args: {
    totalItems: 95,
    pageSize: 10,
    defaultPage: 2,
    siblingCount: 1,
    boundaryCount: 1,
    showFirstLast: true,
    showPageSizeSelector: false,
    showTotalCount: true,
    variant: 'outlined',
    shape: 'rounded',
    color: 'primary',
    size: 'md',
    disabled: false,
    onpagechange: fn(),
    onpagesizechange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying next-page button activation and `onpagechange` spy invocation.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-pagination-next'));
    await expect(args.onpagechange).toHaveBeenCalledWith(3);
  },
};

/**
 * Side-by-side comparison of `outlined`, `filled`, and `text` variants across `rounded` and `circular` shapes.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicPagination,
      layout: 'column',
      items: [
        {
          label: 'Outlined + Rounded',
          props: { testId: 'pg-var-outlined', totalItems: 95, defaultPage: 2, variant: 'outlined', shape: 'rounded' },
        },
        {
          label: 'Filled + Circular + First/Last',
          props: {
            testId: 'pg-var-circular',
            totalItems: 95,
            defaultPage: 4,
            variant: 'filled',
            shape: 'circular',
            showFirstLast: true,
          },
        },
        {
          label: 'Text + Full Toolbar (Count + Page Size)',
          props: {
            testId: 'pg-var-text',
            totalItems: 120,
            defaultPage: 3,
            variant: 'text',
            showFirstLast: true,
            showTotalCount: true,
            showPageSizeSelector: true,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `AtomicSize` presets (`xs`..`xl`) and semantic `ColorIntent` active page tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicPagination,
      layout: 'column',
      items: [
        { label: 'XS — Primary', props: { testId: 'pg-sz-xs', totalItems: 50, defaultPage: 2, size: 'xs', color: 'primary' } },
        { label: 'MD — Secondary', props: { testId: 'pg-sz-md', totalItems: 50, defaultPage: 2, size: 'md', color: 'secondary' } },
        { label: 'LG — Tertiary (Circular)', props: { testId: 'pg-sz-lg', totalItems: 50, defaultPage: 3, size: 'lg', color: 'tertiary', shape: 'circular' } },
        { label: 'XL — Success', props: { testId: 'pg-sz-xl', totalItems: 50, defaultPage: 4, size: 'xl', color: 'success' } },
        { label: 'Error & Warning Intents', props: { testId: 'pg-col-err', totalItems: 50, defaultPage: 2, color: 'error' } },
      ],
    },
  }),
};

/**
 * Tests multi-step page jumps, `aria-current="page"` transitions, and live range summary updates.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-pagination-interactive',
    totalItems: 120,
    pageSize: 10,
    defaultPage: 4,
    showFirstLast: true,
    showPageSizeSelector: true,
    showTotalCount: true,
    onpagechange: fn(),
    onpagesizechange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-pagination-interactive-page-5'));
    await expect(args.onpagechange).toHaveBeenCalledWith(5);
    await expect(canvas.getByTestId('magic-pagination-interactive-total')).toHaveTextContent('41-50 of 120');
    await userEvent.click(canvas.getByTestId('magic-pagination-interactive-first'));
    await expect(canvas.getByTestId('magic-pagination-interactive-total')).toHaveTextContent('1-10 of 120');
  },
};

/**
 * Showcases globally disabled pagination controls and natural first/last boundary button disabling.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicPagination,
      layout: 'column',
      items: [
        {
          label: 'Disabled Pagination Bar',
          props: {
            testId: 'pg-dis-all',
            totalItems: 95,
            defaultPage: 3,
            disabled: true,
            showFirstLast: true,
            showPageSizeSelector: true,
            showTotalCount: true,
          },
        },
        {
          label: 'First Page Boundary (Prev/First Disabled)',
          props: { testId: 'pg-dis-first', totalItems: 40, defaultPage: 1, showFirstLast: true },
        },
        {
          label: 'Last Page Boundary (Next/Last Disabled)',
          props: { testId: 'pg-dis-last', totalItems: 40, defaultPage: 4, showFirstLast: true },
        },
      ],
    },
  }),
};

/**
 * Exercises empty 0-item datasets, single-page collections, and deep 500-page ellipsis truncation.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicPagination,
      layout: 'column',
      items: [
        {
          label: 'Zero Items (0-0 of 0)',
          props: { testId: 'pg-edge-zero', totalItems: 0, showTotalCount: true, showFirstLast: true },
        },
        {
          label: 'Single Page (All Arrows Disabled)',
          props: { testId: 'pg-edge-single', totalItems: 6, pageSize: 10, showTotalCount: true },
        },
        {
          label: 'Deep Dataset (5,000 Items — Dual Ellipses)',
          props: { testId: 'pg-edge-deep', totalItems: 5000, pageSize: 10, defaultPage: 250, showTotalCount: true, showFirstLast: true },
        },
      ],
    },
  }),
};

/**
 * Demonstrates extended sibling/boundary windows and custom page-size option presets.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicPagination,
      layout: 'column',
      items: [
        {
          label: 'Wide Sibling & Boundary Window (siblingCount=2, boundaryCount=2)',
          props: {
            testId: 'pg-comp-wide',
            totalItems: 200,
            pageSize: 10,
            defaultPage: 10,
            siblingCount: 2,
            boundaryCount: 2,
            showFirstLast: true,
          },
        },
        {
          label: 'Complete Data-Grid Footer Toolbar',
          props: {
            testId: 'pg-comp-toolbar',
            totalItems: 340,
            pageSize: 25,
            pageSizeOptions: [10, 25, 50, 100],
            defaultPage: 3,
            shape: 'circular',
            color: 'secondary',
            showFirstLast: true,
            showTotalCount: true,
            showPageSizeSelector: true,
          },
        },
      ],
    },
  }),
};

/**
 * Verifies contrast of active solid indicators, borders, and native page-size `<select>` in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicPagination,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'pg-dark-primary',
            totalItems: 120,
            defaultPage: 5,
            showFirstLast: true,
            showTotalCount: true,
            showPageSizeSelector: true,
            color: 'primary',
          },
        },
        {
          props: {
            testId: 'pg-dark-circular',
            totalItems: 80,
            defaultPage: 3,
            shape: 'circular',
            variant: 'outlined',
            color: 'tertiary',
          },
        },
      ],
    },
  }),
};
