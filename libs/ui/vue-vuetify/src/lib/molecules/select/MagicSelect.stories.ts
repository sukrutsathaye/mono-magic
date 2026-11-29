import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, within } from 'storybook/test';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicSelect from './MagicSelect.vue';

const OPTIONS = [
  { value: 'react', label: 'React 19' },
  { value: 'angular', label: 'Angular 22' },
  { value: 'vue', label: 'Vue 3.5' },
  { value: 'svelte', label: 'Svelte 5', disabled: true },
];

const OPTION_GROUPS = [
  {
    label: 'Web Frameworks',
    options: [
      { value: 'react', label: 'React 19 + MUI v9' },
      { value: 'angular', label: 'Angular 22 + Material' },
      { value: 'vue', label: 'Vue 3.5 + Vuetify 3' },
    ],
  },
  {
    label: 'Cross-Platform Mobile',
    options: [
      { value: 'rn', label: 'Expo 56 + RN Paper' },
      { value: 'flutter', label: 'Flutter Material 3' },
    ],
  },
  {
    label: 'Archived Targets',
    disabled: true,
    options: [{ value: 'legacy', label: 'AngularJS 1.x' }],
  },
];

/**
 * `MagicSelect` wraps Vuetify 3's `v-select` across `outlined` and `filled` Material 3
 * field appearances, supporting flat `options`, categorized `optionGroups`, `multiple`
 * selection with chip summaries (`customTriggerSummary`), persistent hints, and validation errors.
 *
 * - **Vuetify Primitives**: `v-select` with flattened section headers, chip summaries, and `error-messages`.
 * - **Appearances & Sizes**: `outlined` / `filled` and `xs`..`xl` density tokens.
 * - **References**:
 *   - [Material 3 Menus & Exposed Dropdowns](https://m3.material.io/components/menus/guidelines#946b3365-6b81-4c28-922d-885d2fb5d6a1)
 *   - [Vuetify 3 Selects (`v-select`)](https://vuetifyjs.com/en/components/selects/)
 */
const meta: Meta<typeof MagicSelect> = {
  title: 'Molecules/Select',
  component: MagicSelect,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicSelect` adapts Vuetify 3 `v-select` to the polyglot `SelectMoleculeProps` contract with generic `v-model` binding, grouped options, multi-select chip summaries, and accessible hint/error feedback.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Floating field label for the select combobox.',
      table: { category: 'Content' },
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text shown when no value is selected.',
      table: { category: 'Content' },
    },
    hint: {
      control: 'text',
      description: 'Persistent helper text displayed beneath the field.',
      table: { category: 'Content' },
    },
    errorText: {
      control: 'text',
      description: 'Validation error message switching the field into an error state.',
      table: { category: 'Content' },
    },
    options: {
      control: 'object',
      description: 'Flat list of selectable `{ value, label, disabled }` options.',
      table: { category: 'Content' },
    },
    optionGroups: {
      control: 'object',
      description: 'Grouped option sections with section headers and group-level `disabled` support.',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'filled'],
      description: 'Material 3 text-field container style.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic density preset mapped to Vuetify field density.',
      table: { category: 'Appearance' },
    },
    value: {
      control: 'object',
      description: 'Controlled selected value (or array of values when `multiple` is true).',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'object',
      description: 'Two-way `v-model` alias for `value`.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables opening the dropdown and mutes the field.',
      table: { category: 'State' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the select field as required for form validation.',
      table: { category: 'State' },
    },
    multiple: {
      control: 'boolean',
      description: 'Allows selecting multiple options simultaneously.',
      table: { category: 'Behavior' },
    },
    customTriggerSummary: {
      control: 'boolean',
      description: 'Renders selected multi-select values as compact chips inside the trigger.',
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
      description: 'Explicit `aria-label` override for the combobox.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted when the selected value or array of values changes.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'UI Framework',
    placeholder: 'Choose a framework...',
    hint: 'Select target framework',
    options: OPTIONS,
    value: 'vue',
    appearance: 'outlined',
    size: 'md',
    multiple: false,
    customTriggerSummary: false,
    required: false,
    disabled: false,
    onChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Reactive `v-model` playground verifying accessible combobox rendering.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicSelect },
    setup() {
      const selected = ref(args.value ?? 'vue');
      watch(
        () => args.value,
        (next) => {
          if (next !== undefined) selected.value = next;
        },
      );
      return { args, selected };
    },
    template: `
      <div style="max-width: 380px;">
        <MagicSelect v-bind="args" v-model="selected" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('combobox', { name: 'UI Framework' })).toBeTruthy();
  },
};

/**
 * Compares `outlined` vs `filled` appearances, multi-select chip summaries, and grouped options.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicSelect },
    setup: () => ({ options: OPTIONS, groups: OPTION_GROUPS }),
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 400px;">
        <MagicSelect label="Outlined Single" appearance="outlined" :options="options" value="react" />
        <MagicSelect label="Filled Single" appearance="filled" :options="options" value="vue" hint="Filled M3 container" />
        <MagicSelect
          label="Multi-Select with Chips"
          appearance="outlined"
          multiple
          custom-trigger-summary
          :options="options"
          :value="['react', 'vue']"
        />
        <MagicSelect label="Categorized Groups" appearance="outlined" :option-groups="groups" value="flutter" />
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` density presets (`xs`..`xl`) across `outlined` and `filled` fields.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicSelect },
    setup: () => ({ options: OPTIONS }),
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 400px;">
        <MagicSelect label="Extra Small (xs)" size="xs" :options="options" value="vue" />
        <MagicSelect label="Small (sm)" size="sm" :options="options" value="react" />
        <MagicSelect label="Medium (md)" size="md" appearance="filled" :options="options" value="angular" />
        <MagicSelect label="Large (lg)" size="lg" :options="options" value="vue" />
        <MagicSelect label="Extra Large (xl)" size="xl" appearance="filled" :options="options" value="react" />
      </div>
    `,
  }),
};

/**
 * Stateful multi-select playground with programmatic Select All / Clear actions and live selection readout.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicSelect, MagicButton },
    setup() {
      const selected = ref<string[]>(['react', 'vue']);
      const selectAllEnabled = () => {
        selected.value = ['react', 'angular', 'vue'];
      };
      const clearAll = () => {
        selected.value = [];
      };
      return { options: OPTIONS, selected, selectAllEnabled, clearAll };
    },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 420px;">
        <MagicSelect
          v-model="selected"
          label="Target Build Matrix"
          multiple
          custom-trigger-summary
          :options="options"
          hint="Svelte 5 is locked in this preset"
        />
        <div class="d-flex flex-wrap align-center ga-2">
          <MagicButton label="Select All Enabled" size="xs" variant="tonal" @click="selectAllEnabled" />
          <MagicButton label="Clear" size="xs" variant="outlined" color="neutral" @click="clearAll" />
          <span class="text-caption text-medium-emphasis">Active ({{ selected.length }}): {{ selected.join(', ') || 'none' }}</span>
        </div>
      </div>
    `,
  }),
};

/**
 * Showcases `disabled` single-select and multi-select chip states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicSelect },
    setup: () => ({ options: OPTIONS }),
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 400px;">
        <MagicSelect label="Disabled Outlined" :options="options" value="vue" disabled />
        <MagicSelect
          label="Disabled Multi-Select"
          appearance="filled"
          multiple
          custom-trigger-summary
          :options="options"
          :value="['react', 'angular']"
          disabled
        />
      </div>
    `,
  }),
};

/**
 * Exercises required validation `errorText`, empty option lists, and long option labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicSelect },
    setup: () => ({
      options: OPTIONS,
      longOptions: [
        {
          value: 'enterprise-eu',
          label: 'European Union Multi-Cluster Sovereign Cloud Deployment Region (eu-central-1)',
        },
      ],
    }),
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 400px;">
        <MagicSelect
          label="Required Framework"
          :options="options"
          required
          error-text="Please choose at least one target UI library."
        />
        <MagicSelect
          label="Empty Options Catalog"
          :options="[]"
          placeholder="No frameworks registered"
          hint="0 available options"
        />
        <MagicSelect
          label="Overflowing Option Label"
          :options="longOptions"
          value="enterprise-eu"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates grouped `optionGroups` composition inside a deployment filter card.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicSelect, MagicButton },
    setup() {
      const target = ref('vue');
      return { groups: OPTION_GROUPS, target };
    },
    template: `
      <div class="d-flex flex-column ga-3 pa-4 border rounded" style="max-width: 440px;">
        <div class="text-subtitle-1 font-weight-bold">Publish Storybook Target</div>
        <MagicSelect
          v-model="target"
          label="Select Platform Package"
          :option-groups="groups"
          hint="Grouped by Web, Mobile, and Archived tiers"
        />
        <div class="d-flex justify-end">
          <MagicButton :label="'Deploy ' + target" size="sm" leading-icon="rocket-launch" />
        </div>
      </div>
    `,
  }),
};

/**
 * Verifies field border, chip contrast, and validation error legibility in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicSelect },
    setup: () => ({ options: OPTIONS }),
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 400px;">
        <MagicSelect label="Outlined Dark" appearance="outlined" :options="options" value="vue" />
        <MagicSelect
          label="Filled Multi Dark"
          appearance="filled"
          multiple
          custom-trigger-summary
          :options="options"
          :value="['react', 'vue']"
        />
        <MagicSelect label="Validation Error Dark" :options="options" error-text="Selection is required." />
      </div>
    `,
  }),
};
