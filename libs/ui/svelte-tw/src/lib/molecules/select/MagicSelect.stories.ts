import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicSelect from './MagicSelect.svelte';

const OPTIONS = [
  { value: 'svelte', label: 'Svelte 5' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'react', label: 'React 19' },
  { value: 'angular', label: 'Angular 22', disabled: true },
];

const OPTION_GROUPS = [
  {
    label: 'Web Frameworks',
    options: [
      { value: 'svelte', label: 'Svelte 5 + Tailwind v4' },
      { value: 'vue', label: 'Vue 3.5 + Vuetify' },
      { value: 'react', label: 'React 19 + MUI v9' },
    ],
  },
  {
    label: 'Mobile Runtimes',
    options: [
      { value: 'rn', label: 'React Native Paper' },
      { value: 'flutter', label: 'Flutter Material 3' },
    ],
  },
];

/**
 * `MagicSelect` composes `MagicFormField` with an accessible `role="combobox"` trigger and
 * floating `role="listbox"` option menu styled with Material 3 Tailwind CSS v4 tokens,
 * supporting single and multi-selection, grouped options, compact `+N more` summaries, and error hints.
 *
 * - **Composed Molecules**: `MagicFormField` (`outlined` and `filled` appearances).
 * - **Selection Modes**: Single value or `multiple` array selection with optional `customTriggerSummary`.
 * - **References**:
 *   - [Material 3 Text Fields & Menus](https://m3.material.io/components/menus/guidelines)
 *   - [Svelte 5 `$bindable` Props](https://svelte.dev/docs/svelte/$bindable)
 */
const meta: Meta<typeof MagicSelect> = {
  title: 'Molecules/Select',
  component: MagicSelect,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicSelect` delivers single- and multi-select dropdown controls wrapped in `MagicFormField`, complete with `optionGroups`, validation error messaging, and compact trigger summaries.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Field label rendered by `MagicFormField`.',
      table: { category: 'Content' },
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text shown when no option is selected.',
      table: { category: 'Content' },
    },
    hint: {
      control: 'text',
      description: 'Subscript helper text rendered below the field.',
      table: { category: 'Content' },
    },
    errorText: {
      control: 'text',
      description: 'Validation error message overriding `hint` and applying error styling.',
      table: { category: 'State' },
    },
    options: {
      control: 'object',
      description: 'Flat list of `SelectOption` entries.',
      table: { category: 'Content' },
    },
    optionGroups: {
      control: 'object',
      description: 'Grouped `SelectOptionGroup` sections rendered inside the listbox.',
      table: { category: 'Content' },
    },
    value: {
      control: 'object',
      description: 'Selected option value or array of values (`$bindable`).',
      table: { category: 'State' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'filled'],
      description: 'Material 3 container style forwarded to `MagicFormField`.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic field size token (`xs`..`xl`).',
      table: { category: 'Appearance' },
    },
    floatLabel: {
      control: 'select',
      options: ['auto', 'always'],
      description: 'Controls floating label behavior in `MagicFormField`.',
      table: { category: 'Appearance' },
    },
    subscriptSizing: {
      control: 'select',
      options: ['fixed', 'dynamic'],
      description: 'Reserves fixed subscript height or collapses when empty.',
      table: { category: 'Layout' },
    },
    hideRequiredMarker: {
      control: 'boolean',
      description: 'Suppresses the required `*` indicator on the label.',
      table: { category: 'Appearance' },
    },
    panelClass: {
      control: 'text',
      description: 'Optional extra CSS classes appended to the floating listbox panel.',
      table: { category: 'Appearance' },
    },
    multiple: {
      control: 'boolean',
      description: 'Enables multi-selection (`aria-multiselectable="true"`).',
      table: { category: 'Behavior' },
    },
    customTriggerSummary: {
      control: 'boolean',
      description: 'Formats multi-select triggers as `"First (+N more)"` instead of a full comma list.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Marks ripple feedback as disabled via `data-disable-ripple`.',
      table: { category: 'Behavior' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the combobox as required (`aria-required="true"`).',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables opening the combobox and lowers field opacity.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` for the combobox trigger button.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for wrapper, trigger, listbox, and options.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for combobox and listbox.',
      table: { category: 'Accessibility' },
    },
    onchange: {
      action: 'onchange',
      description: 'Fired with the next single value or selected array when options toggle.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'UI Framework',
    placeholder: 'Choose framework',
    hint: 'Select your target design-system package.',
    options: OPTIONS,
    appearance: 'outlined',
    size: 'md',
    multiple: false,
    required: false,
    disabled: false,
    customTriggerSummary: false,
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground opening the combobox and selecting an enabled option.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.click(canvas.getByTestId('magic-select-option-svelte'));
    await expect(args.onchange).toHaveBeenCalledWith('svelte');
  },
};

/**
 * Compares `outlined` and `filled` appearances across single-select, multi-select, and compact summary modes.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSelect,
      layout: 'grid',
      items: [
        {
          label: 'Outlined (Placeholder)',
          props: { testId: 'sel-var-out', label: 'Framework', placeholder: 'Choose framework', options: OPTIONS, appearance: 'outlined' },
        },
        {
          label: 'Filled (Pre-selected)',
          props: { testId: 'sel-var-fill', label: 'Framework', options: OPTIONS, value: 'vue', appearance: 'filled' },
        },
        {
          label: 'Multi-Select (Comma Joined)',
          props: { testId: 'sel-var-multi', label: 'Targets', options: OPTIONS, multiple: true, value: ['svelte', 'react'] },
        },
        {
          label: 'Multi-Select (+N Summary)',
          props: {
            testId: 'sel-var-summary',
            label: 'Targets',
            options: OPTIONS,
            multiple: true,
            customTriggerSummary: true,
            value: ['svelte', 'vue', 'react'],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) across outlined and filled containers.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSelect,
      layout: 'column',
      items: [
        { label: 'XS', props: { testId: 'sel-sz-xs', label: 'Size XS', options: OPTIONS, value: 'svelte', size: 'xs' } },
        { label: 'SM', props: { testId: 'sel-sz-sm', label: 'Size SM', options: OPTIONS, value: 'vue', size: 'sm' } },
        { label: 'MD', props: { testId: 'sel-sz-md', label: 'Size MD', options: OPTIONS, value: 'react', size: 'md' } },
        { label: 'LG (Filled)', props: { testId: 'sel-sz-lg', label: 'Size LG', options: OPTIONS, value: 'svelte', size: 'lg', appearance: 'filled' } },
        { label: 'XL', props: { testId: 'sel-sz-xl', label: 'Size XL', options: OPTIONS, value: 'vue', size: 'xl' } },
      ],
    },
  }),
};

/**
 * Opens a multi-select combobox interactively, toggles a second option, and verifies the `+1 more` trigger summary.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-select-interactive',
    label: 'Active Libraries',
    options: OPTIONS,
    multiple: true,
    customTriggerSummary: true,
    value: ['svelte'],
    class: 'mb-52',
    onchange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByTestId('magic-select-interactive-trigger');
    await userEvent.click(trigger);
    await expect(canvas.getByTestId('magic-select-interactive-option-angular')).toBeDisabled();
    await userEvent.click(canvas.getByTestId('magic-select-interactive-option-vue'));
    await expect(args.onchange).toHaveBeenCalledWith(['svelte', 'vue']);
    await expect(trigger).toHaveTextContent('Svelte 5 (+1 more)');
  },
};

/**
 * Showcases disabled empty and pre-selected comboboxes across `outlined` and `filled` appearances.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSelect,
      layout: 'grid',
      items: [
        {
          label: 'Disabled Empty Outlined',
          props: { testId: 'sel-dis-empty', label: 'Locked Field', placeholder: 'Unavailable', options: OPTIONS, disabled: true },
        },
        {
          label: 'Disabled Pre-selected Filled',
          props: { testId: 'sel-dis-val', label: 'Locked Runtime', options: OPTIONS, value: 'svelte', appearance: 'filled', disabled: true },
        },
      ],
    },
  }),
};

/**
 * Exercises required field validation `errorText`, empty option lists, and long label overflow.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSelect,
      layout: 'column',
      items: [
        {
          label: 'Required Validation Error',
          props: {
            testId: 'sel-edge-err',
            label: 'Deployment Region',
            placeholder: 'Select region',
            options: OPTIONS,
            required: true,
            errorText: 'Please select at least one target framework before deploying.',
          },
        },
        {
          label: 'Empty Options Fallback',
          props: {
            testId: 'sel-edge-empty',
            label: 'Available Clusters',
            placeholder: 'No clusters provisioned',
            hint: 'Provision a cluster first to populate options.',
            options: [],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates `optionGroups` section headers, helper hints, and `hideRequiredMarker` customization.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSelect,
      layout: 'grid',
      items: [
        {
          label: 'Grouped Options (Web & Mobile)',
          props: {
            testId: 'sel-comp-groups',
            label: 'Polyglot Target',
            options: [],
            optionGroups: OPTION_GROUPS,
            value: 'svelte',
            hint: 'Grouped by platform target.',
          },
        },
        {
          label: 'Multi-Group Selection + Dynamic Subscript',
          props: {
            testId: 'sel-comp-multi-group',
            label: 'Matrix Targets',
            options: [],
            optionGroups: OPTION_GROUPS,
            multiple: true,
            customTriggerSummary: true,
            value: ['svelte', 'flutter'],
            appearance: 'filled',
            subscriptSizing: 'dynamic',
          },
        },
      ],
    },
  }),
};

/**
 * Verifies `MagicFormField` borders, filled backgrounds, and error text contrast in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSelect,
      layout: 'grid',
      items: [
        { props: { testId: 'sel-dark-out', label: 'Outlined Dark', options: OPTIONS, value: 'svelte', hint: 'Material 3 dark surface' } },
        { props: { testId: 'sel-dark-fill', label: 'Filled Dark', options: OPTIONS, value: 'vue', appearance: 'filled' } },
        { props: { testId: 'sel-dark-err', label: 'Validation Dark', options: OPTIONS, required: true, errorText: 'Selection required.' } },
      ],
    },
  }),
};
