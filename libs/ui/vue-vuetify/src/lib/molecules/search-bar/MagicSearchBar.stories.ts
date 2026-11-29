import { computed, ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicSearchBar from './MagicSearchBar.vue';

/**
 * `MagicSearchBar` is an accessible `role="search"` form molecule combining Vuetify 3's
 * clearable outlined `v-text-field` (with leading `mdi-magnify` icon) and `MagicButton`
 * submit action.
 *
 * - **Composed Atoms**: `MagicButton` (`type="submit"`).
 * - **Vuetify Primitives**: `v-text-field` (`variant="outlined"`, `clearable`, `prepend-inner-icon="mdi-magnify"`).
 * - **Two-Way Binding**: Supports both `v-model` (`modelValue`) and `v-model:query`.
 * - **References**:
 *   - [Material 3 Search](https://m3.material.io/components/search/overview)
 *   - [Vuetify 3 Text Fields (`v-text-field`)](https://vuetifyjs.com/en/components/text-fields/)
 */
const meta: Meta<typeof MagicSearchBar> = {
  title: 'Molecules/SearchBar',
  component: MagicSearchBar,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicSearchBar` wraps Vuetify 3 `v-text-field` and `MagicButton` inside a semantic `<form role="search">`, supporting live two-way query binding, Enter/submit events, clearable input, and coordinated loading/disabled states.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Optional floating field label inside `v-text-field`.',
      table: { category: 'Content' },
    },
    placeholder: {
      control: 'text',
      description: 'Input placeholder text when the query is empty.',
      table: { category: 'Content' },
    },
    submitLabel: {
      control: 'text',
      description: 'Visible label rendered on the trailing submit `MagicButton`.',
      table: { category: 'Content' },
    },
    buttonVariant: {
      control: 'select',
      options: ['filled', 'tonal', 'outlined', 'elevated', 'text'],
      description: 'Material 3 emphasis style for the trailing submit button.',
      table: { category: 'Appearance' },
    },
    buttonColor: {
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
      description: 'Semantic Material 3 color intent shared by field focus ring and submit button.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size preset controlling input density and submit button size.',
      table: { category: 'Appearance' },
    },
    query: {
      control: 'text',
      description: 'Controlled search query string (`v-model:query`).',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'text',
      description: 'Two-way `v-model` alias for `query`.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables typing, clearing, and form submission.',
      table: { category: 'State' },
    },
    loading: {
      control: 'boolean',
      description: 'Shows progress indicators on both the text field and submit button while blocking duplicate submits.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` forwarded to the underlying `v-text-field`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector on the text input.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible `aria-label` applied to the `<form role="search">` landmark.',
      table: { category: 'Accessibility' },
    },
    onSearch: {
      action: 'search',
      description: 'Emitted with the current query string when the search form is submitted.',
      table: { category: 'Events' },
    },
  },
  args: {
    placeholder: 'Search components...',
    submitLabel: 'Search',
    buttonVariant: 'filled',
    buttonColor: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    onSearch: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Reactive `v-model` playground verifying typing and form submission spy invocation.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicSearchBar },
    setup() {
      const query = ref(args.query ?? '');
      watch(
        () => args.query,
        (next) => {
          if (next !== undefined) query.value = next;
        },
      );
      return { args, query };
    },
    template: `
      <div style="max-width: 480px;">
        <MagicSearchBar v-bind="args" v-model="query" />
      </div>
    `,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByPlaceholderText('Search components...');
    await userEvent.type(input, 'card');
    await userEvent.click(canvas.getByRole('button', { name: 'Search' }));
    await expect(args.onSearch).toHaveBeenCalledWith('card');
  },
};

/**
 * Compares all submit button emphasis variants (`filled`, `tonal`, `outlined`, `elevated`, `text`) and floating labels.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicSearchBar },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 520px;">
        <MagicSearchBar button-variant="filled" placeholder="Filled submit button" />
        <MagicSearchBar button-variant="tonal" label="Component Name" placeholder="Tonal with floating label" />
        <MagicSearchBar button-variant="outlined" placeholder="Outlined submit button" />
        <MagicSearchBar button-variant="elevated" placeholder="Elevated submit button" />
        <MagicSearchBar button-variant="text" submit-label="Filter" placeholder="Text submit button" />
      </div>
    `,
  }),
};

/**
 * Exercises `AtomicSize` presets (`xs`..`xl`) and semantic `ColorIntent` accents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicSearchBar },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 520px;">
        <MagicSearchBar size="xs" button-color="primary" placeholder="XS Primary" />
        <MagicSearchBar size="sm" button-color="secondary" placeholder="SM Secondary" />
        <MagicSearchBar size="md" button-color="tertiary" placeholder="MD Tertiary" />
        <MagicSearchBar size="lg" button-color="success" placeholder="LG Success" />
        <MagicSearchBar size="xl" button-color="warning" placeholder="XL Warning" />
      </div>
    `,
  }),
};

/**
 * Live interactive catalog filter updating matching UI packages in real time via `v-model`.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicSearchBar },
    setup() {
      const packages = [
        'react-mui (React 19 + MUI v9)',
        'ng-mat (Angular 22 + Material)',
        'vue-vuetify (Vue 3.5 + Vuetify 3)',
        'svelte-tw (Svelte 5 + Tailwind v4)',
        'rn-paper (Expo 56 + RN Paper)',
        'fl-mat (Flutter Material 3)',
      ];
      const query = ref('vue');
      const submittedQuery = ref('vue');
      const matches = computed(() =>
        packages.filter((p) => p.toLowerCase().includes(query.value.trim().toLowerCase())),
      );
      return { query, submittedQuery, matches };
    },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 520px;">
        <MagicSearchBar
          v-model="query"
          label="Filter UI Libraries"
          submit-label="Apply"
          @search="(q) => (submittedQuery = q)"
        />
        <div class="text-caption text-medium-emphasis">
          Live matches ({{ matches.length }}): {{ matches.join(' · ') || 'None' }}
          — Last submitted: <strong>{{ submittedQuery || '(empty)' }}</strong>
        </div>
      </div>
    `,
  }),
};

/**
 * Showcases muted `disabled` state alongside active `loading` spinners on input and submit button.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicSearchBar },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 520px;">
        <MagicSearchBar disabled query="Read-only workspace" placeholder="Disabled search" />
        <MagicSearchBar loading query="indexing symbols..." submit-label="Searching" button-color="tertiary" />
      </div>
    `,
  }),
};

/**
 * Exercises empty query state, long multi-token query strings, and zero-match feedback UI.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicSearchBar },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 520px;">
        <MagicSearchBar label="Catalog Filter" query="" placeholder="Empty initial query" />
        <MagicSearchBar
          query="scope:ui type:component lang:ts status:passing framework:vuetify-3"
          submit-label="Run Query"
          button-color="error"
          button-variant="outlined"
        />
      </div>
    `,
  }),
};

/**
 * Composes `MagicSearchBar` with quick-suggestion buttons that populate `v-model` on click.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicSearchBar, MagicButton },
    setup() {
      const query = ref('');
      const presets = ['Atoms', 'Molecules', 'Organisms', 'Dark Theme'];
      return { query, presets };
    },
    template: `
      <div class="d-flex flex-column ga-3 pa-4 border rounded" style="max-width: 560px;">
        <MagicSearchBar
          v-model="query"
          placeholder="Search Storybook stories..."
          submit-label="Filter"
          button-variant="tonal"
        />
        <div class="d-flex flex-wrap align-center ga-2">
          <span class="text-caption text-medium-emphasis">Quick filters:</span>
          <MagicButton
            v-for="preset in presets"
            :key="preset"
            :label="preset"
            size="xs"
            variant="outlined"
            shape="pill"
            color="secondary"
            @click="query = preset"
          />
        </div>
      </div>
    `,
  }),
};

/**
 * Verifies input outline contrast and button emphasis under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicSearchBar },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 520px;">
        <MagicSearchBar query="Vuetify 3" button-variant="filled" button-color="primary" />
        <MagicSearchBar placeholder="Search dark catalog..." button-variant="tonal" button-color="secondary" />
      </div>
    `,
  }),
};
