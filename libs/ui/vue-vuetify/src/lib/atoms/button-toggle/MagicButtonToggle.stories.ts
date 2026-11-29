import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicButtonToggle from './MagicButtonToggle.vue';

const ALIGNMENT_OPTIONS = [
  { value: 'left', label: 'Left', icon: 'format-align-left' },
  { value: 'center', label: 'Center', icon: 'format-align-center' },
  { value: 'right', label: 'Right', icon: 'format-align-right' },
];

const FORMAT_OPTIONS = [
  { value: 'bold', label: 'Bold', icon: 'format-bold' },
  { value: 'italic', label: 'Italic', icon: 'format-italic' },
  { value: 'underline', label: 'Underline', icon: 'format-underline' },
];

/**
 * `MagicButtonToggle` wraps Vuetify 3's `v-btn-toggle` and `v-btn` to implement
 * Material 3 segmented buttons across single-select and multi-select modes,
 * horizontal and vertical orientations, and optional checkmark selection indicators.
 *
 * - **Selection Modes**: `single` (exclusive choice) and `multiple` (independent toggles).
 * - **Appearances**: `standard` (`outlined` M3 segmented border) and `legacy` (`elevated` surface).
 * - **Orientations**: Horizontal row (`vertical: false`) or stacked column (`vertical: true`).
 * - **References**:
 *   - [Material 3 Segmented Buttons](https://m3.material.io/components/segmented-buttons/overview)
 *   - [Vuetify 3 Button Groups (`v-btn-toggle`)](https://vuetifyjs.com/en/components/button-groups/)
 */
const meta: Meta<typeof MagicButtonToggle> = {
  title: 'Atoms/ButtonToggle',
  component: MagicButtonToggle,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicButtonToggle` delivers Material 3 segmented button groups built on Vuetify 3 `v-btn-toggle`, supporting `v-model`, mandatory selection, leading icons with automatic `mdi-check` active state indicators, and per-option or group-level disabled states.',
      },
    },
  },
  argTypes: {
    options: {
      control: 'object',
      description:
        'Required array of toggle option descriptors (`{ value, label, icon?, disabled?, ariaLabel? }`).',
      table: { category: 'Content' },
    },
    value: {
      control: 'text',
      description: 'Controlled selected value (or array of values in `multiple` mode).',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'text',
      description: 'Vue `v-model` binding alias for `value`.',
      table: { category: 'State' },
    },
    selectionMode: {
      control: 'select',
      options: ['single', 'multiple'],
      description: 'Controls exclusive single-selection vs multi-selection behavior.',
      table: { category: 'Behavior' },
    },
    appearance: {
      control: 'select',
      options: ['standard', 'legacy'],
      description: 'Visual container treatment (`standard` outlined M3 vs `legacy` elevated).',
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
      description: 'Semantic Material 3 palette intent applied to selected segments.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token controlling density and button height.',
      table: { category: 'Appearance' },
    },
    hideSelectionIndicator: {
      control: 'boolean',
      description: 'Suppresses the automatic `mdi-check` leading icon on selected segments.',
      table: { category: 'Appearance' },
    },
    vertical: {
      control: 'boolean',
      description: 'Stacks segments vertically instead of horizontally.',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Prevents deselecting the last active segment (`mandatory` in Vuetify).',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all segments in the toggle group.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description:
        'Keeps segments focusable with `aria-disabled="true"` while blocking selection changes.',
      table: { category: 'State' },
    },
    name: {
      control: 'text',
      description: 'Accessible group name fallback when `ariaLabel` is omitted.',
      table: { category: 'Accessibility' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` on the segmented button group.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted whenever the active segment selection changes.',
      table: { category: 'Events' },
    },
    'onUpdate:modelValue': {
      action: 'update:modelValue',
      description: 'Emitted to synchronize Vue `v-model` state.',
      table: { category: 'Events' },
    },
  },
  args: {
    options: ALIGNMENT_OPTIONS,
    value: 'left',
    selectionMode: 'single',
    appearance: 'standard',
    color: 'primary',
    size: 'md',
    vertical: false,
    hideSelectionIndicator: false,
    required: false,
    disabled: false,
    disabledInteractive: false,
    ariaLabel: 'Text alignment',
    onChange: fn(),
    'onUpdate:modelValue': fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive single-selection playground wired to Storybook Controls and `fn()` spies.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicButtonToggle },
    setup() {
      const selected = ref(args.modelValue ?? args.value ?? 'left');
      watch(
        () => args.value,
        (next) => {
          if (next !== undefined) {
            selected.value = next;
          }
        },
      );
      return { args, selected };
    },
    template: `<MagicButtonToggle v-bind="args" v-model="selected" />`,
  }),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const centerBtn = canvas.getByRole('button', { name: /Center/i });
    await userEvent.click(centerBtn);
    await expect(args.onChange).toHaveBeenCalledWith('center');
  },
};

/**
 * Compares `standard` vs `legacy` appearances, `single` vs `multiple` modes,
 * `hideSelectionIndicator`, and `vertical` orientation side-by-side.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicButtonToggle },
    setup() {
      return { alignment: ALIGNMENT_OPTIONS, formats: FORMAT_OPTIONS };
    },
    template: `
      <div class="d-flex flex-wrap ga-6 align-start">
        <div class="d-flex flex-column ga-2">
          <span class="text-caption">Standard (Single)</span>
          <MagicButtonToggle :options="alignment" value="left" appearance="standard" aria-label="Standard single" />
        </div>
        <div class="d-flex flex-column ga-2">
          <span class="text-caption">Legacy Elevated</span>
          <MagicButtonToggle :options="alignment" value="center" appearance="legacy" color="secondary" aria-label="Legacy elevated" />
        </div>
        <div class="d-flex flex-column ga-2">
          <span class="text-caption">Multiple (No Check Indicator)</span>
          <MagicButtonToggle
            :options="formats"
            :value="['bold', 'italic']"
            selection-mode="multiple"
            hide-selection-indicator
            color="tertiary"
            aria-label="Text formatting"
          />
        </div>
        <div class="d-flex flex-column ga-2">
          <span class="text-caption">Vertical Mandatory</span>
          <MagicButtonToggle
            :options="alignment"
            value="right"
            vertical
            required
            color="primary"
            aria-label="Vertical alignment"
          />
        </div>
      </div>
    `,
  }),
};

/**
 * Showcases all 5 `AtomicSize` tokens (`xs`..`xl`) and all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicButtonToggle },
    setup() {
      const compactOptions = [
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
      ];
      const colors = [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'neutral',
      ] as const;
      return { compactOptions, colors };
    },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-4 align-center">
          <MagicButtonToggle :options="compactOptions" value="day" size="xs" aria-label="XS toggle" />
          <MagicButtonToggle :options="compactOptions" value="day" size="sm" aria-label="SM toggle" />
          <MagicButtonToggle :options="compactOptions" value="week" size="md" aria-label="MD toggle" />
          <MagicButtonToggle :options="compactOptions" value="week" size="lg" aria-label="LG toggle" />
          <MagicButtonToggle :options="compactOptions" value="month" size="xl" aria-label="XL toggle" />
        </div>
        <div class="d-flex flex-wrap ga-4 align-center">
          <MagicButtonToggle
            v-for="intent in colors"
            :key="intent"
            :options="compactOptions"
            value="week"
            :color="intent"
            size="sm"
            :aria-label="intent + ' color toggle'"
          />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful multi-select rich-text formatting toolbar verifying live `v-model` selection updates.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicButtonToggle },
    setup() {
      const formats = ref<string[]>(['bold']);
      return { formats, options: FORMAT_OPTIONS };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicButtonToggle
          v-model="formats"
          :options="options"
          selection-mode="multiple"
          color="secondary"
          aria-label="Rich text formatting"
        />
        <div class="text-caption">Active formats: {{ formats.join(', ') || 'none' }}</div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Active formats: bold/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: /Italic/i }));
    await expect(
      canvas.getByText(/Active formats: bold, italic/),
    ).toBeInTheDocument();
  },
};

/**
 * Demonstrates group-level `disabled`, focusable `disabledInteractive`, and per-option `disabled` segments.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicButtonToggle },
    setup() {
      const mixedOptions = [
        { value: 'free', label: 'Starter' },
        { value: 'pro', label: 'Pro' },
        { value: 'enterprise', label: 'Enterprise (Locked)', disabled: true },
      ];
      return { alignment: ALIGNMENT_OPTIONS, mixedOptions };
    },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicButtonToggle :options="alignment" value="left" disabled aria-label="Disabled group" />
        <MagicButtonToggle
          :options="alignment"
          value="center"
          disabled
          disabled-interactive
          color="secondary"
          aria-label="Disabled interactive group"
        />
        <MagicButtonToggle :options="mixedOptions" value="pro" color="primary" aria-label="Partially disabled options" />
      </div>
    `,
  }),
};

/**
 * Exercises empty `options` array resilience, mandatory single-option group, and long localized segment labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicButtonToggle },
    setup() {
      const emptyOptions: { value: string; label: string }[] = [];
      const verboseOptions = [
        { value: ' chronological', label: 'Chronological Descending' },
        { value: 'relevance', label: 'Semantic Relevance Score' },
      ];
      return { emptyOptions, verboseOptions };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <div class="text-caption">Empty options array (graceful zero-button container):</div>
        <MagicButtonToggle :options="emptyOptions" aria-label="Empty toggle group" />
        <div class="text-caption">Long segment labels with mandatory selection:</div>
        <MagicButtonToggle
          :options="verboseOptions"
          value="relevance"
          required
          color="warning"
          aria-label="Sort order"
        />
      </div>
    `,
  }),
};

/**
 * Composes multiple `MagicButtonToggle` groups with leading icons inside an editor toolbar layout.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicButtonToggle },
    setup() {
      const align = ref('left');
      const style = ref<string[]>(['bold']);
      const viewOptions = [
        { value: 'code', label: 'Code', icon: 'xml', ariaLabel: 'Source code view' },
        { value: 'split', label: 'Split', icon: 'view-split-vertical', ariaLabel: 'Split editor view' },
        { value: 'preview', label: 'Preview', icon: 'eye-outline', ariaLabel: 'Live preview' },
      ];
      const view = ref('split');
      return {
        align,
        style,
        view,
        alignment: ALIGNMENT_OPTIONS,
        formats: FORMAT_OPTIONS,
        viewOptions,
      };
    },
    template: `
      <v-sheet border rounded="lg" class="pa-3 d-inline-flex flex-wrap ga-3 align-center">
        <MagicButtonToggle v-model="view" :options="viewOptions" size="sm" required color="primary" aria-label="Editor mode" />
        <v-divider vertical />
        <MagicButtonToggle v-model="align" :options="alignment" size="sm" required color="secondary" aria-label="Alignment" />
        <v-divider vertical />
        <MagicButtonToggle v-model="style" :options="formats" size="sm" selection-mode="multiple" color="tertiary" aria-label="Typography" />
      </v-sheet>
    `,
  }),
};

/**
 * Verifies active segment indicator contrast and borders under the Material 3 dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicButtonToggle },
    setup() {
      return { alignment: ALIGNMENT_OPTIONS, formats: FORMAT_OPTIONS };
    },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicButtonToggle :options="alignment" value="center" color="primary" aria-label="Dark primary" />
        <MagicButtonToggle
          :options="formats"
          :value="['bold', 'underline']"
          selection-mode="multiple"
          appearance="legacy"
          color="secondary"
          aria-label="Dark secondary"
        />
      </div>
    `,
  }),
};
