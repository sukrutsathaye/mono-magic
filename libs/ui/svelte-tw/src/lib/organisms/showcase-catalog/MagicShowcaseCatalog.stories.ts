import type { Meta, StoryObj } from '@storybook/svelte-vite';
import type { MagicShowcaseItem } from '@mono-magic/atomic-design-interfaces';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.svelte';

const ITEMS: readonly MagicShowcaseItem[] = [
  {
    id: 'svelte-tw',
    title: 'Svelte TW',
    category: 'storybook',
    framework: 'Svelte 5 + Tailwind v4',
    description: '31 Atomic Design components with runes and Bits UI.',
    tags: ['Svelte 5', 'Tailwind v4'],
    status: 'passing',
    primaryLabel: 'Open Storybook',
    secondaryLabel: 'Coverage',
    metrics: [{ label: 'Lines', value: 97, threshold: 80 }],
  },
  {
    id: 'react-mui',
    title: 'React MUI',
    category: 'storybook',
    framework: 'React 19 + MUI v9',
    description: 'Polymorphic Material 3 components with Vitest browser baselines.',
    tags: ['React 19', 'MUI'],
    status: 'passing',
    primaryLabel: 'Open Storybook',
    metrics: [{ label: 'Lines', value: 94, threshold: 80 }],
  },
  {
    id: 'fl-mat',
    title: 'Flutter Material',
    category: 'widgetbook',
    framework: 'Flutter 3.50',
    description: 'Cross-platform Material 3 Dart widgets and Widgetbook catalog.',
    tags: ['Dart', 'Material 3'],
    status: 'passing',
    primaryLabel: 'Open Widgetbook',
    metrics: [{ label: 'Lines', value: 92, threshold: 80 }],
  },
];

/**
 * `MagicShowcaseCatalog` is a domain showcase organism composing `MagicButton` category filter pills,
 * `MagicSearchBar` live search, and responsive 1-to-4 column `MagicCard` grids enriched with
 * `MagicBadge` build statuses (`passing`, `warning`, `failing`, `pending`), `MagicChip` tag strips,
 * and threshold-aware `MagicProgressIndicator` coverage meters.
 *
 * - **Composed Atoms & Molecules**: `MagicButton`, `MagicBadge`, `MagicProgressIndicator`, `MagicCard`, `MagicSearchBar`.
 * - **Responsive Grid**: `1`, `2`, `3`, or `4` columns with automatic category derivation.
 * - **References**:
 *   - [Material 3 Cards](https://m3.material.io/components/cards/overview)
 *   - [Svelte 5 `$derived` Rune](https://svelte.dev/docs/svelte/$derived)
 */
const meta: Meta<typeof MagicShowcaseCatalog> = {
  title: 'Organisms/ShowcaseCatalog',
  component: MagicShowcaseCatalog,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicShowcaseCatalog` renders an interactive portfolio portal combining category filter buttons, `MagicSearchBar` text filtering, and metric-rich `MagicCard` tiles.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Optional catalog heading rendered above the filter toolbar.',
      table: { category: 'Content' },
    },
    subtitle: {
      control: 'text',
      description: 'Optional supporting subtitle rendered beneath `title`.',
      table: { category: 'Content' },
    },
    items: {
      control: 'object',
      description: 'Collection of `MagicShowcaseItem` descriptors rendered as `MagicCard` tiles.',
      table: { category: 'Content' },
    },
    categories: {
      control: 'object',
      description: 'Explicit category filter list (auto-derived from `items` when omitted).',
      table: { category: 'Content' },
    },
    emptyMessage: {
      control: 'text',
      description: 'Message rendered inside the dashed empty state when no items match.',
      table: { category: 'Content' },
    },
    searchPlaceholder: {
      control: 'text',
      description: 'Placeholder text forwarded to the embedded `MagicSearchBar`.',
      table: { category: 'Content' },
    },
    columns: {
      control: 'select',
      options: [1, 2, 3, 4],
      description: 'Responsive grid column count (`1`..`4`).',
      table: { category: 'Layout' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent applied to active category pills and primary card actions.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token recorded on `data-size`.',
      table: { category: 'Appearance' },
    },
    searchable: {
      control: 'boolean',
      description: 'Toggles the inline `MagicSearchBar` filter input.',
      table: { category: 'Behavior' },
    },
    selectedCategory: {
      control: 'text',
      description: 'Currently active category filter (`$bindable`, defaults to `"All"`).',
      table: { category: 'State' },
    },
    searchQuery: {
      control: 'text',
      description: 'Current search query string (`$bindable`).',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the `<section>` landmark.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for categories, search bar, and empty state.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label on the `<section>` landmark.',
      table: { category: 'Accessibility' },
    },
    onCategoryChange: {
      action: 'onCategoryChange',
      description: 'Fired with `(category)` when a category `MagicButton` is clicked.',
      table: { category: 'Events' },
    },
    onSearchChange: {
      action: 'onSearchChange',
      description: 'Fired with `(query)` when the catalog search input changes or submits.',
      table: { category: 'Events' },
    },
  },
  args: {
    title: 'Polyglot Showcases',
    subtitle: 'Interactive Storybooks, Widgetbook & Live Coverage Portals',
    items: ITEMS,
    searchable: true,
    columns: 3,
    color: 'primary',
    size: 'md',
    onCategoryChange: fn(),
    onSearchChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying category filter pill selection and `onCategoryChange` callback.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-showcase-catalog-category-widgetbook'));
    await expect(args.onCategoryChange).toHaveBeenCalledWith('widgetbook');
    await expect(canvas.getByTestId('showcase-card-fl-mat')).toBeVisible();
  },
};

/**
 * Compares 3-column searchable catalogs with headings against compact 2-column unsearchable grids.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicShowcaseCatalog,
      layout: 'column',
      items: [
        {
          label: '3-Column Full Portal Header + Search',
          props: {
            testId: 'cat-var-3col',
            title: 'UI Showcase Portal',
            subtitle: 'Select a framework showcase to inspect interactive stories.',
            items: ITEMS,
            columns: 3,
            searchable: true,
          },
        },
        {
          label: '2-Column Compact Grid (Unsearchable)',
          props: {
            testId: 'cat-var-2col',
            items: ITEMS.slice(0, 2),
            columns: 2,
            searchable: false,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises 1-, 2-, and 4-column responsive layouts across `primary`, `secondary`, and `tertiary` intents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicShowcaseCatalog,
      layout: 'column',
      items: [
        {
          label: '1-Column List + Secondary Color Intent',
          props: { testId: 'cat-col-1', items: ITEMS.slice(0, 2), columns: 1, color: 'secondary', size: 'sm', searchable: false },
        },
        {
          label: '4-Column Dense Wall + Tertiary Color Intent',
          props: { testId: 'cat-col-4', items: ITEMS, columns: 4, color: 'tertiary', size: 'lg', searchable: false },
        },
      ],
    },
  }),
};

/**
 * Tests combined category pill filtering and live text search narrowing down rendered `MagicCard` tiles.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-showcase-catalog-interactive',
    title: 'Interactive Filter Matrix',
    items: ITEMS,
    columns: 3,
    searchable: true,
    onCategoryChange: fn(),
    onSearchChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-showcase-catalog-interactive-category-storybook'));
    await expect(args.onCategoryChange).toHaveBeenCalledWith('storybook');
    const searchInput = canvas.getByTestId('magic-showcase-catalog-interactive-search-input-input');
    await userEvent.type(searchInput, 'Svelte');
    await expect(args.onSearchChange).toHaveBeenCalled();
    await expect(canvas.getByTestId('showcase-card-svelte-tw')).toBeVisible();
    await expect(canvas.queryByTestId('showcase-card-react-mui')).toBeNull();
  },
};

/**
 * Showcases `pending` build pipelines and read-only (`searchable: false`) catalog states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicShowcaseCatalog,
      layout: 'column',
      items: [
        {
          label: 'Pending CI Pipeline & Read-Only Catalog',
          props: {
            testId: 'cat-pending',
            title: 'Queued Builds',
            searchable: false,
            columns: 2,
            items: [
              {
                id: 'rn-paper',
                title: 'React Native Paper',
                category: 'storybook',
                framework: 'Expo 56 + RN 0.85',
                description: 'Awaiting Chromium visual runner shard...',
                status: 'pending',
                primaryLabel: 'Queued',
              },
              {
                id: 'ng-mat',
                title: 'Angular Material',
                category: 'storybook',
                framework: 'Angular 22',
                description: 'Building static Storybook bundle...',
                status: 'pending',
                primaryLabel: 'Queued',
              },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises empty catalog arrays, unmatched search filters, and `failing` / `warning` coverage thresholds.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicShowcaseCatalog,
      layout: 'column',
      items: [
        {
          label: 'Failing & Below-Threshold Coverage Cards',
          props: {
            testId: 'cat-edge-status',
            searchable: false,
            columns: 2,
            items: [
              {
                id: 'exp-alpha',
                title: 'Experimental Sandbox',
                category: 'labs',
                framework: 'WASM Preview',
                description: 'Coverage below 80% gate triggers warning bar.',
                status: 'warning',
                metrics: [{ label: 'Branches', value: 68, threshold: 80 }],
              },
              {
                id: 'broken-pkg',
                title: 'Legacy Adapter',
                category: 'labs',
                framework: 'Deprecated',
                description: '2 snapshot diffs detected during CI verification.',
                status: 'failing',
                metrics: [{ label: 'Visual Pass', value: 45, threshold: 100 }],
              },
            ],
          },
        },
        {
          label: 'Zero Matching Showcases Empty State',
          props: {
            testId: 'cat-edge-empty',
            items: [],
            searchable: false,
            emptyMessage: 'No showcase artifacts published for this branch yet.',
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates multi-metric `MagicCard` compositions with dual action buttons, tags, and custom categories.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicShowcaseCatalog,
      layout: 'column',
      items: [
        {
          label: 'Multi-Metric Cards + Dual Actions + Explicit Categories',
          props: {
            testId: 'cat-comp-rich',
            title: 'Quality & Coverage Gateways',
            categories: ['All', 'web', 'mobile'],
            columns: 2,
            color: 'secondary',
            items: [
              {
                id: 'web-suite',
                title: 'Web UI Suite',
                category: 'web',
                packageName: '@mono-magic/svelte-tw',
                description: 'Full 8-story matrix with Playwright visual baselines.',
                tags: ['Storybook 9', 'Vitest', 'Playwright'],
                status: 'passing',
                secondaryLabel: 'Vitest Report',
                primaryLabel: 'Launch Portal',
                metrics: [
                  { label: 'Statements', value: 97, threshold: 85 },
                  { label: 'Branches', value: 91, threshold: 80 },
                ],
              },
              {
                id: 'mobile-suite',
                title: 'Mobile UI Suite',
                category: 'mobile',
                packageName: 'fl_mat',
                description: 'Flutter Material 3 Widgetbook golden verification.',
                tags: ['Flutter 3.50', 'Widgetbook'],
                status: 'passing',
                secondaryLabel: 'Docs',
                primaryLabel: 'Launch Widgetbook',
                metrics: [
                  { label: 'Lines', value: 93, threshold: 85 },
                  { label: 'Widgets', value: 100, threshold: 90 },
                ],
              },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Verifies `MagicCard` surfaces, progress bars, category pills, and empty borders in `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicShowcaseCatalog,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'cat-dark',
            title: 'Polyglot Showcases (Dark)',
            subtitle: 'Material 3 dark elevation & progress indicators',
            items: ITEMS,
            columns: 3,
            searchable: true,
          },
        },
      ],
    },
  }),
};
