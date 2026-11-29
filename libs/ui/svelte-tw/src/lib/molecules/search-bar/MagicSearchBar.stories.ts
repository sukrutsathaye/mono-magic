import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicSearchBar from './MagicSearchBar.svelte';

/**
 * `MagicSearchBar` composes `MagicTextInput` (`type="search"`) and `MagicButton` (`type="submit"`)
 * inside an accessible `<form role="search">` landmark with Material 3 Tailwind CSS v4 tokens,
 * instant inline clear (`✕`) button visibility, and loading/disabled state synchronization.
 *
 * - **Composed Atoms**: `MagicTextInput` + `MagicButton`.
 * - **Button Variants**: `filled`, `tonal`, `outlined`, `elevated`, `text` across all 7 `ColorIntent`s.
 * - **References**:
 *   - [Material 3 Search](https://m3.material.io/components/search/overview)
 *   - [Svelte 5 `$bindable` Props](https://svelte.dev/docs/svelte/$bindable)
 */
const meta: Meta<typeof MagicSearchBar> = {
  title: 'Molecules/SearchBar',
  component: MagicSearchBar,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicSearchBar` pairs `MagicTextInput` and `MagicButton` in an accessible `role="search"` form with live query binding, one-click clearing, and synchronized loading/disabled states.',
      },
    },
  },
  argTypes: {
    query: {
      control: 'text',
      description: 'Current search query text (`$bindable`).',
      table: { category: 'Content' },
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text rendered inside `MagicTextInput` when empty.',
      table: { category: 'Content' },
    },
    label: {
      control: 'text',
      description: 'Optional visible field label rendered above the search input.',
      table: { category: 'Content' },
    },
    submitLabel: {
      control: 'text',
      description: 'Visible label rendered on the submit `MagicButton`.',
      table: { category: 'Content' },
    },
    buttonVariant: {
      control: 'select',
      options: ['filled', 'tonal', 'outlined', 'elevated', 'text'],
      description: 'Material 3 emphasis variant forwarded to the submit `MagicButton`.',
      table: { category: 'Appearance' },
    },
    buttonColor: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent forwarded to the submit `MagicButton`.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Synchronized atomic size token applied to both input and submit button.',
      table: { category: 'Appearance' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the search input, submit button, and inline clear control.',
      table: { category: 'State' },
    },
    loading: {
      control: 'boolean',
      description: 'Displays a spinner on the submit `MagicButton` and blocks duplicate submissions.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the `<form>` element.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for form, input, clear, and submit controls.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the `role="search"` landmark.',
      table: { category: 'Accessibility' },
    },
    onquerychange: {
      action: 'onquerychange',
      description: 'Fired on every keystroke or when the clear button resets the query.',
      table: { category: 'Events' },
    },
    onsearch: {
      action: 'onsearch',
      description: 'Fired with the current query string when the search form is submitted.',
      table: { category: 'Events' },
    },
    onclear: {
      action: 'onclear',
      description: 'Fired when the inline `✕` clear button is clicked.',
      table: { category: 'Events' },
    },
  },
  args: {
    query: '',
    placeholder: 'Search components...',
    submitLabel: 'Search',
    buttonVariant: 'filled',
    buttonColor: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    onquerychange: fn(),
    onsearch: fn(),
    onclear: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying typing into `MagicTextInput` and submitting via `MagicButton`.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByTestId('magic-search-bar-input-input');
    await userEvent.type(input, 'button');
    await userEvent.click(canvas.getByTestId('magic-search-bar-submit'));
    await expect(args.onsearch).toHaveBeenCalledWith('button');
  },
};

/**
 * Compares `filled`, `tonal`, `outlined`, and `elevated` submit button variants and labeled inputs.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSearchBar,
      layout: 'column',
      items: [
        {
          label: 'Filled Submit (Default)',
          props: { testId: 'sb-var-filled', placeholder: 'Search atoms & molecules...', buttonVariant: 'filled' },
        },
        {
          label: 'Tonal Submit + Pre-filled Query',
          props: { testId: 'sb-var-tonal', query: 'MagicDataTable', buttonVariant: 'tonal', buttonColor: 'secondary' },
        },
        {
          label: 'Outlined Submit + Field Label',
          props: { testId: 'sb-var-outlined', label: 'Documentation Search', placeholder: 'Filter guides...', buttonVariant: 'outlined' },
        },
        {
          label: 'Elevated Submit',
          props: { testId: 'sb-var-elevated', placeholder: 'Quick jump...', submitLabel: 'Jump', buttonVariant: 'elevated' },
        },
      ],
    },
  }),
};

/**
 * Exercises `AtomicSize` presets (`xs`..`xl`) alongside semantic `ColorIntent` submit buttons.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSearchBar,
      layout: 'column',
      items: [
        { label: 'SM — Primary', props: { testId: 'sb-sz-sm', size: 'sm', buttonColor: 'primary', placeholder: 'Compact search...' } },
        { label: 'MD — Tertiary', props: { testId: 'sb-sz-md', size: 'md', buttonColor: 'tertiary', placeholder: 'Standard search...' } },
        { label: 'LG — Success', props: { testId: 'sb-sz-lg', size: 'lg', buttonColor: 'success', submitLabel: 'Find' } },
        { label: 'XL — Neutral Tonal', props: { testId: 'sb-sz-xl', size: 'xl', buttonColor: 'neutral', buttonVariant: 'tonal' } },
      ],
    },
  }),
};

/**
 * Tests clearing a pre-populated query with `✕` followed by typing a fresh query and submitting.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-search-bar-interactive',
    label: 'Filter Packages',
    query: 'svelte-tw',
    onquerychange: fn(),
    onsearch: fn(),
    onclear: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-search-bar-interactive-clear'));
    await expect(args.onclear).toHaveBeenCalledTimes(1);
    const input = canvas.getByTestId('magic-search-bar-interactive-input-input');
    await userEvent.type(input, 'vuetify');
    await userEvent.click(canvas.getByTestId('magic-search-bar-interactive-submit'));
    await expect(args.onsearch).toHaveBeenCalledWith('vuetify');
  },
};

/**
 * Showcases `loading` submission spinners and `disabled` search bars (which suppress the clear button).
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSearchBar,
      layout: 'column',
      items: [
        {
          label: 'Loading Search Request',
          props: { testId: 'sb-loading', query: 'Indexing semantic tokens...', loading: true },
        },
        {
          label: 'Disabled Empty Search Bar',
          props: { testId: 'sb-disabled-empty', placeholder: 'Search index offline', disabled: true },
        },
        {
          label: 'Disabled Pre-populated Query',
          props: { testId: 'sb-disabled-query', query: 'Locked query', disabled: true },
        },
      ],
    },
  }),
};

/**
 * Exercises long query overflow handling and error-accented filter bars.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSearchBar,
      layout: 'column',
      items: [
        {
          label: 'Long Query Overflow Resilience',
          props: {
            testId: 'sb-edge-long',
            query: 'scope:ui type:ui lang:ts MagicShowcaseCatalog visual regression baseline comparison',
            submitLabel: 'Run Query',
          },
        },
        {
          label: 'Incident Log Filter (Error Intent)',
          props: {
            testId: 'sb-edge-error',
            label: 'Filter Failing Checks',
            placeholder: 'status:error service:api-*',
            buttonColor: 'error',
            submitLabel: 'Filter Errors',
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates labeled toolbar filters, compact inline command bars, and custom action labels.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSearchBar,
      layout: 'column',
      items: [
        {
          label: 'Catalog Header Search',
          props: {
            testId: 'sb-comp-catalog',
            label: 'Component Catalog',
            placeholder: 'Search 31 Svelte 5 components...',
            submitLabel: 'Explore',
            buttonVariant: 'filled',
            buttonColor: 'primary',
          },
        },
        {
          label: 'Compact Table Filter Bar',
          props: {
            testId: 'sb-comp-table',
            size: 'sm',
            query: 'coverage:>90',
            submitLabel: 'Apply',
            buttonVariant: 'outlined',
            buttonColor: 'secondary',
          },
        },
      ],
    },
  }),
};

/**
 * Verifies input border contrast, clear button visibility, and button elevation in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSearchBar,
      layout: 'column',
      items: [
        { props: { testId: 'sb-dark-filled', query: 'dark-theme tokens', buttonVariant: 'filled', buttonColor: 'primary' } },
        { props: { testId: 'sb-dark-tonal', label: 'Workspace Search', placeholder: 'Find files...', buttonVariant: 'tonal', buttonColor: 'secondary' } },
      ],
    },
  }),
};
