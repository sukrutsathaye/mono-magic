import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicRadioButton from './MagicRadioButton.vue';

const THEME_OPTIONS = [
  { value: 'light', label: 'Light Theme' },
  { value: 'dark', label: 'Dark Theme' },
  { value: 'system', label: 'System Default' },
];

/**
 * `MagicRadioButton` wraps Vuetify 3's `v-radio-group` and `v-radio` inside an accessible
 * `role="radiogroup"` container, supporting vertical stacks, horizontal inline rows,
 * leading/trailing option labels, and group or per-option disabled states.
 *
 * - **Orientations**: Vertical stack (`vertical: true`, default) or horizontal inline (`vertical: false`).
 * - **Label Placement**: `after` (trailing) or `before` (leading, overridable per option).
 * - **Sizes & Intents**: `xs`..`xl` densities and all 7 semantic `ColorIntent` tokens.
 * - **References**:
 *   - [Material 3 Radio Button](https://m3.material.io/components/radio-button/overview)
 *   - [Vuetify 3 Radio Buttons (`v-radio-group`)](https://vuetifyjs.com/en/components/radio-buttons/)
 */
const meta: Meta<typeof MagicRadioButton> = {
  title: 'Atoms/RadioButton',
  component: MagicRadioButton,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicRadioButton` renders Material 3 exclusive radio selection groups on top of Vuetify 3 `v-radio-group` and `v-radio`, supporting `v-model`, `disabledInteractive` read-only focus, and per-option label placement.',
      },
    },
  },
  argTypes: {
    options: {
      control: 'object',
      description:
        'Required array of radio option descriptors (`{ value, label, disabled?, labelPosition? }`).',
      table: { category: 'Content' },
    },
    value: {
      control: 'text',
      description: 'Controlled selected option value.',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'text',
      description: 'Vue `v-model` binding alias for `value`.',
      table: { category: 'State' },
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
      description: 'Semantic Material 3 palette intent applied to the active radio indicator.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token mapped to Vuetify control density.',
      table: { category: 'Appearance' },
    },
    vertical: {
      control: 'boolean',
      description: 'When `true`, stacks options vertically; when `false`, renders inline horizontally.',
      table: { category: 'Layout' },
    },
    labelPosition: {
      control: 'select',
      options: ['after', 'before'],
      description: 'Default label placement relative to the radio circle.',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the radio group selection as required.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses Vuetify press ripple feedback.',
      table: { category: 'Behavior' },
    },
    name: {
      control: 'text',
      description: 'Native HTML radio group `name` attribute (also fallback `aria-label`).',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all radio options in the group.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Preserves focusability with `aria-disabled="true"` and `readonly` behavior.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id` on the radiogroup container.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible `aria-label` announced for `role="radiogroup"`.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted when the selected radio option value changes.',
      table: { category: 'Events' },
    },
    'onUpdate:modelValue': {
      action: 'update:modelValue',
      description: 'Emitted for Vue `v-model` string synchronization.',
      table: { category: 'Events' },
    },
  },
  args: {
    options: THEME_OPTIONS,
    value: 'system',
    color: 'primary',
    size: 'md',
    vertical: true,
    labelPosition: 'after',
    required: false,
    disableRipple: false,
    disabled: false,
    disabledInteractive: false,
    ariaLabel: 'Theme preference',
    onChange: fn(),
    'onUpdate:modelValue': fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive radio group playground wired to Storybook Controls and `onChange` spy verification.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicRadioButton },
    setup() {
      const selected = ref(args.modelValue ?? args.value ?? 'system');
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
    template: `<MagicRadioButton v-bind="args" v-model="selected" />`,
  }),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const darkOption = canvas.getByLabelText(/Dark Theme/i);
    await userEvent.click(darkOption);
    await expect(args.onChange).toHaveBeenCalledWith('dark');
  },
};

/**
 * Side-by-side comparison of vertical stack, horizontal inline layout, and `labelPosition="before"`.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicRadioButton },
    setup() {
      return { options: THEME_OPTIONS };
    },
    template: `
      <div class="d-flex flex-wrap ga-8 align-start">
        <div>
          <div class="text-caption mb-1">Vertical Stack (Default)</div>
          <MagicRadioButton :options="options" value="light" aria-label="Vertical group" />
        </div>
        <div>
          <div class="text-caption mb-1">Horizontal Inline</div>
          <MagicRadioButton :options="options" value="dark" :vertical="false" color="secondary" aria-label="Horizontal group" />
        </div>
        <div>
          <div class="text-caption mb-1">Label Before</div>
          <MagicRadioButton :options="options" value="system" label-position="before" color="tertiary" aria-label="Label before group" />
        </div>
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` densities (`xs`..`xl`) and all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicRadioButton },
    setup() {
      const pair = [
        { value: 'on', label: 'Active' },
        { value: 'off', label: 'Standby' },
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
      return { pair, colors };
    },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-6 align-center">
          <MagicRadioButton :options="pair" value="on" size="xs" :vertical="false" aria-label="XS radio" />
          <MagicRadioButton :options="pair" value="on" size="sm" :vertical="false" aria-label="SM radio" />
          <MagicRadioButton :options="pair" value="on" size="md" :vertical="false" aria-label="MD radio" />
          <MagicRadioButton :options="pair" value="on" size="lg" :vertical="false" aria-label="LG radio" />
          <MagicRadioButton :options="pair" value="on" size="xl" :vertical="false" aria-label="XL radio" />
        </div>
        <div class="d-flex flex-wrap ga-6 align-center">
          <MagicRadioButton
            v-for="intent in colors"
            :key="intent"
            :options="[{ value: intent, label: intent }]"
            :value="intent"
            :color="intent"
            :vertical="false"
            :aria-label="intent + ' radio'"
          />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful subscription plan selector demonstrating `v-model` updates and locked legacy options.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicRadioButton },
    setup() {
      const selectedPlan = ref('pro');
      const options = [
        { value: 'free', label: 'Free — $0/mo' },
        { value: 'pro', label: 'Pro — $19/mo' },
        { value: 'team', label: 'Team — $49/mo' },
        { value: 'legacy', label: 'Legacy (Unavailable)', disabled: true },
      ];
      return { selectedPlan, options };
    },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicRadioButton
          v-model="selectedPlan"
          :options="options"
          name="billing-plan"
          color="primary"
        />
        <div class="text-caption">Selected billing tier: <strong>{{ selectedPlan }}</strong></div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('pro')).toBeInTheDocument();
    await userEvent.click(canvas.getByLabelText(/Team — \$49\/mo/i));
    await expect(canvas.getByText('team')).toBeInTheDocument();
  },
};

/**
 * Showcases group-level `disabled`, focusable `disabledInteractive`, and individual disabled options.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicRadioButton },
    setup() {
      const partialOptions = [
        { value: 'us-east', label: 'US East (Available)' },
        { value: 'eu-west', label: 'EU West (Maintenance)', disabled: true },
      ];
      return { options: THEME_OPTIONS, partialOptions };
    },
    template: `
      <div class="d-flex flex-wrap ga-8 align-start">
        <MagicRadioButton :options="options" value="light" disabled aria-label="Disabled group" />
        <MagicRadioButton
          :options="options"
          value="dark"
          disabled
          disabled-interactive
          color="secondary"
          aria-label="Disabled interactive group"
        />
        <MagicRadioButton :options="partialOptions" value="us-east" color="primary" aria-label="Region group" />
      </div>
    `,
  }),
};

/**
 * Exercises empty `options` array resilience, unselected initial value, and long multi-line option labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicRadioButton },
    setup() {
      const emptyOptions: { value: string; label: string }[] = [];
      const longOptions = [
        {
          value: 'strict',
          label: 'Enforce strict mutual TLS verification for all cross-cluster service mesh traffic',
        },
        {
          value: 'permissive',
          label: 'Allow permissive plaintext fallback during rolling migration windows',
        },
      ];
      return { emptyOptions, longOptions };
    },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 440px;">
        <div class="text-caption">Empty options array (safe empty radiogroup):</div>
        <MagicRadioButton :options="emptyOptions" aria-label="Empty radio group" />
        <div class="text-caption">Unselected initial state with long labels:</div>
        <MagicRadioButton :options="longOptions" required color="error" aria-label="mTLS policy" />
      </div>
    `,
  }),
};

/**
 * Composes horizontal cadence and vertical deployment region radio groups inside a provisioning card.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicRadioButton },
    setup() {
      const cadence = ref('annual');
      const region = ref('eu-central');
      const cadenceOptions = [
        { value: 'monthly', label: 'Monthly' },
        { value: 'annual', label: 'Annual (Save 20%)' },
      ];
      const regionOptions = [
        { value: 'us-west', label: 'Oregon (us-west-2)' },
        { value: 'eu-central', label: 'Frankfurt (eu-central-1)' },
        { value: 'ap-northeast', label: 'Tokyo (ap-northeast-1)' },
      ];
      return { cadence, region, cadenceOptions, regionOptions };
    },
    template: `
      <v-sheet border rounded="lg" class="pa-4 d-flex flex-column ga-3" style="max-width: 420px;">
        <div class="text-subtitle-2">Cluster Provisioning</div>
        <MagicRadioButton
          v-model="cadence"
          :options="cadenceOptions"
          :vertical="false"
          size="sm"
          color="secondary"
          aria-label="Billing cadence"
        />
        <v-divider />
        <MagicRadioButton
          v-model="region"
          :options="regionOptions"
          color="primary"
          aria-label="Primary region"
        />
      </v-sheet>
    `,
  }),
};

/**
 * Verifies radio ring and active dot contrast across intents under the Material 3 dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicRadioButton },
    setup() {
      return { options: THEME_OPTIONS };
    },
    template: `
      <div class="d-flex flex-wrap ga-8 align-start pa-2">
        <MagicRadioButton :options="options" value="dark" color="primary" aria-label="Dark primary radios" />
        <MagicRadioButton :options="options" value="system" :vertical="false" color="tertiary" aria-label="Dark inline radios" />
      </div>
    `,
  }),
};
