import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicShowcaseItem } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.vue';

const ITEMS: MagicShowcaseItem[] = [
  {
    id: 'react-mui',
    title: 'React + MUI v9',
    packageName: '@mono-magic/react-mui',
    category: 'storybook',
    description: 'React 19 Material 3 UI library',
    tags: ['React 19', 'MUI v9'],
    status: 'passing',
    primaryHref: './react-mui/',
    secondaryHref: './coverage/react-mui/',
    metrics: [{ label: 'Lines', value: 96, threshold: 80 }],
  },
  {
    id: 'vue-vuetify',
    title: 'Vue + Vuetify 3',
    packageName: '@mono-magic/vue-vuetify',
    category: 'storybook',
    description: 'Vue 3.5 Material 3 UI library',
    tags: ['Vue 3', 'Vuetify 3'],
    status: 'passing',
    primaryHref: './vue-vuetify/',
    secondaryHref: './coverage/vue-vuetify/',
    metrics: [{ label: 'Lines', value: 93.3, threshold: 80 }],
  },
  {
    id: 'fl-mat',
    title: 'Flutter + M3',
    packageName: 'fl_mat',
    category: 'widgetbook',
    description: 'Flutter Material 3 Widgetbook',
    tags: ['Flutter', 'Dart'],
    status: 'passing',
    primaryHref: './fl-mat/',
    metrics: [{ label: 'Lines', value: 94.5, threshold: 80 }],
  },
];

/**
 * `MagicShowcaseCatalog` is a domain organism that renders a filterable, searchable
 * 1-to-4 column grid of polyglot UI showcase cards, composing `MagicChip`,
 * `MagicSearchBar`, `MagicCard`, `MagicBadge`, `MagicProgressIndicator`, and `MagicButton`.
 *
 * - **Composed Atoms & Molecules**: `MagicBadge`, `MagicButton`, `MagicChip`, `MagicProgressIndicator`, `MagicCard`, `MagicSearchBar`.
 * - **Vuetify Primitives**: `v-card`, `v-chip-group`, `v-progress-linear`, `v-text-field`, `v-btn` (via composed Magic primitives).
 * - **Named Slots**: `#headerActions` and `#cardFooter="{ item }"`.
 * - **References**:
 *   - [Material 3 Cards](https://m3.material.io/components/cards/overview)
 *   - [Vuetify 3 Cards (`v-card`)](https://vuetifyjs.com/en/components/cards/)
 */
const meta: Meta<typeof MagicShowcaseCatalog> = {
  title: 'Organisms/ShowcaseCatalog',
  component: MagicShowcaseCatalog,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicShowcaseCatalog` powers the monorepo showcase & coverage portal, combining selectable category `MagicChip` filters, `MagicSearchBar` full-text search, status `MagicBadge` indicators, threshold-aware `MagicProgressIndicator` bars, and `MagicCard` tiles.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Optional catalog heading rendered at the top of the section.',
      table: { category: 'Content' },
    },
    subtitle: {
      control: 'text',
      description: 'Optional descriptive subtitle rendered beneath `title`.',
      table: { category: 'Content' },
    },
    items: {
      control: 'object',
      description: 'Array of `MagicShowcaseItem` entries rendered as cards (required).',
      table: { category: 'Content' },
    },
    categories: {
      control: 'object',
      description: 'Explicit category chip list (auto-derived from `items` when omitted).',
      table: { category: 'Content' },
    },
    searchPlaceholder: {
      control: 'text',
      description: 'Placeholder text passed to the integrated `MagicSearchBar`.',
      table: { category: 'Content' },
    },
    emptyMessage: {
      control: 'text',
      description: 'Fallback copy rendered when no showcase items match the active filters.',
      table: { category: 'Content' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    columns: {
      control: 'select',
      options: [1, 2, 3, 4],
      description: 'Number of CSS grid columns (`1`..`4`).',
      table: { category: 'Layout' },
    },
    selectedCategory: {
      control: 'text',
      description: 'Controlled selected category filter (`"All"` shows every category).',
      table: { category: 'State' },
    },
    searchQuery: {
      control: 'text',
      description: 'Controlled search filter query string.',
      table: { category: 'State' },
    },
    searchable: {
      control: 'boolean',
      description: 'Displays the `MagicSearchBar` filter input beside the category chips.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` attribute.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector on the `<section>` landmark.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the catalog `<section>` landmark.',
      table: { category: 'Accessibility' },
    },
    onCategoryChange: {
      action: 'categoryChange',
      description: 'Emitted when the user selects a category chip.',
      table: { category: 'Events' },
    },
    onSearchChange: {
      action: 'searchChange',
      description: 'Emitted when the catalog search query updates or submits.',
      table: { category: 'Events' },
    },
    onSelectItem: {
      action: 'selectItem',
      description: 'Emitted when a showcase card is clicked.',
      table: { category: 'Events' },
    },
    headerActions: {
      control: false,
      description: 'Trailing header slot rendered beside the title and subtitle.',
      table: { category: 'Slots' },
    },
    cardFooter: {
      control: false,
      description: 'Scoped slot (`{ item }`) overriding the default card footer action buttons.',
      table: { category: 'Slots' },
    },
  },
  args: {
    title: 'Polyglot Showcases',
    subtitle: 'Interactive Storybooks & Widgetbook',
    items: ITEMS,
    selectedCategory: 'All',
    searchable: true,
    searchPlaceholder: 'Search showcases...',
    columns: 3,
    emptyMessage: 'No showcases match your filter.',
    size: 'md',
    onCategoryChange: fn(),
    onSearchChange: fn(),
    onSelectItem: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying category chip filtering and card `data-testid` lookup.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('widgetbook'));
    await expect(canvas.getByTestId('showcase-card-fl-mat')).toBeTruthy();
    await expect(args.onCategoryChange).toHaveBeenCalledWith('widgetbook');
  },
};

/**
 * Showcases all 4 `MagicShowcaseStatus` badges (`passing`, `warning`, `failing`, `pending`) in a 2-column grid.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicShowcaseCatalog },
    setup: () => ({
      statusItems: [
        { ...ITEMS[0], status: 'passing' as const },
        {
          id: 'svelte-tw',
          title: 'Svelte 5 + Tailwind v4',
          packageName: '@mono-magic/svelte-tw',
          category: 'storybook',
          description: 'Runes + Bits UI component suite',
          tags: ['Svelte 5', 'Tailwind v4'],
          status: 'warning' as const,
          metrics: [{ label: 'Branches', value: 81.2, threshold: 80 }],
        },
        {
          id: 'rn-paper',
          title: 'Expo 56 + RN Paper',
          packageName: '@mono-magic/rn-paper',
          category: 'storybook',
          description: 'React Native Paper v5 mobile/web kit',
          tags: ['Expo 56', 'RN Paper'],
          status: 'failing' as const,
          metrics: [{ label: 'Lines', value: 72.0, threshold: 80 }],
        },
        {
          id: 'fl-mat',
          title: 'Flutter Material 3',
          packageName: 'fl_mat',
          category: 'widgetbook',
          description: 'Queued CI build',
          tags: ['Flutter'],
          status: 'pending' as const,
        },
      ] as MagicShowcaseItem[],
    }),
    template: `
      <MagicShowcaseCatalog
        title="CI Health Matrix"
        subtitle="Status badges and threshold-aware progress indicators"
        :items="statusItems"
        :columns="2"
      />
    `,
  }),
};

/**
 * Compares single-column list density (`columns: 1`) against 3-column grid layout (`columns: 3`).
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicShowcaseCatalog },
    setup: () => ({ items: ITEMS }),
    template: `
      <div class="d-flex flex-column ga-6">
        <MagicShowcaseCatalog title="Single-Column Stack" :items="items.slice(0, 2)" :columns="1" size="sm" />
        <MagicShowcaseCatalog title="Three-Column Grid" :items="items" :columns="3" size="lg" />
      </div>
    `,
  }),
};

/**
 * Stateful interactive explorer tracking selected category, search query, and last clicked item.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicShowcaseCatalog, MagicButton },
    setup() {
      const category = ref('All');
      const query = ref('');
      const selectedTitle = ref('None');
      const resetFilters = () => {
        category.value = 'All';
        query.value = '';
      };
      return { items: ITEMS, category, query, selectedTitle, resetFilters };
    },
    template: `
      <div class="d-flex flex-column ga-3">
        <div class="d-flex flex-wrap align-center justify-space-between ga-2 pa-2 border rounded text-caption">
          <span>
            Category: <strong>{{ category }}</strong> · Query: <strong>{{ query || '(none)' }}</strong> · Last clicked: <strong>{{ selectedTitle }}</strong>
          </span>
          <MagicButton label="Reset Filters" size="xs" variant="outlined" color="secondary" @click="resetFilters" />
        </div>
        <MagicShowcaseCatalog
          title="Interactive Portal"
          :items="items"
          :selected-category="category"
          :search-query="query"
          searchable
          @category-change="(c) => (category = c)"
          @search-change="(q) => (query = q)"
          @select-item="(item) => (selectedTitle = item.title)"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates `pending` showcase items awaiting initial coverage and visual snapshot jobs.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicShowcaseCatalog },
    setup: () => ({
      pendingItems: ITEMS.map((item) => ({
        ...item,
        status: 'pending' as const,
        metrics: undefined,
      })),
    }),
    template: `
      <MagicShowcaseCatalog
        title="Queued Pipeline Builds"
        subtitle="Awaiting coverage and visual regression artifacts"
        :items="pendingItems"
        :columns="3"
      />
    `,
  }),
};

/**
 * Exercises 0-item `emptyMessage` fallback and below-threshold error metrics (`value < threshold`).
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicShowcaseCatalog },
    setup: () => ({
      emptyItems: [] as MagicShowcaseItem[],
      failingItems: [
        {
          id: 'experimental-ui',
          title: 'Experimental Adapter',
          packageName: '@mono-magic/experimental',
          category: 'sandbox',
          description: 'Coverage fell below mandatory 80% engineering-standards gate.',
          status: 'failing' as const,
          metrics: [
            { label: 'Lines', value: 64.5, threshold: 80 },
            { label: 'Branches', value: 58.0, threshold: 80 },
          ],
        },
      ] as MagicShowcaseItem[],
    }),
    template: `
      <div class="d-flex flex-column ga-6">
        <MagicShowcaseCatalog
          title="Empty Search Result"
          :items="emptyItems"
          empty-message="No showcases match your filter."
        />
        <MagicShowcaseCatalog
          title="Threshold Gate Failure"
          :items="failingItems"
          :columns="1"
        />
      </div>
    `,
  }),
};

/**
 * Exercises `#headerActions` and `#cardFooter` scoped slots with custom CTAs per showcase item.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicShowcaseCatalog, MagicButton },
    setup: () => ({ items: ITEMS }),
    template: `
      <MagicShowcaseCatalog
        title="Custom Portal Actions"
        subtitle="Using #headerActions and #cardFooter scoped slots"
        :items="items"
        :columns="3"
      >
        <template #headerActions>
          <MagicButton label="Sync Coverage" size="sm" variant="tonal" leading-icon="refresh" />
        </template>
        <template #cardFooter="{ item }">
          <MagicButton :label="'Inspect ' + item.id" size="xs" variant="outlined" color="secondary" />
          <MagicButton label="Launch" size="xs" variant="filled" color="primary" />
        </template>
      </MagicShowcaseCatalog>
    `,
  }),
};

/**
 * Verifies card outlines, category chips, badges, and progress bars under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicShowcaseCatalog },
    setup: () => ({ items: ITEMS }),
    template: `
      <MagicShowcaseCatalog
        title="Polyglot Showcases (Dark)"
        subtitle="Material 3 dark surface verification"
        :items="items"
        searchable
        :columns="3"
      />
    `,
  }),
};
