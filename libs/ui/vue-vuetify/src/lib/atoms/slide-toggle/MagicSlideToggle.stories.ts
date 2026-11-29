import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicSlideToggle from './MagicSlideToggle.vue';

/**
 * `MagicSlideToggle` wraps Vuetify 3's inset `v-switch` to render Material 3 toggle switches
 * with built-in thumb icons (`mdi-check` / `mdi-close`), reversible label placement,
 * semantic color intents, and `disabledInteractive` accessibility support.
 *
 * - **Thumb Icons**: Enabled by default (`hideIcon: false`) or suppressed (`hideIcon: true`).
 * - **Label Placement**: `after` (trailing, default) or `before` (leading).
 * - **Sizes & Intents**: `xs`..`xl` densities and all 7 semantic `ColorIntent` tokens.
 * - **References**:
 *   - [Material 3 Switch](https://m3.material.io/components/switch/overview)
 *   - [Vuetify 3 Switches (`v-switch`)](https://vuetifyjs.com/en/components/switches/)
 */
const meta: Meta<typeof MagicSlideToggle> = {
  title: 'Atoms/SlideToggle',
  component: MagicSlideToggle,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicSlideToggle` implements Material 3 inset switches on top of Vuetify 3 `v-switch`, supporting `v-model`, optional `mdi-check`/`mdi-close` thumb glyphs, `labelPosition`, and `disabledInteractive` focus preservation.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible text label rendered adjacent to the switch track.',
      table: { category: 'Content' },
    },
    checked: {
      control: 'boolean',
      description: 'Controlled boolean on/off state of the switch.',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'boolean',
      description: 'Vue `v-model` binding alias for `checked`.',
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
      description: 'Semantic Material 3 palette intent applied when the switch is on.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token mapped to Vuetify control density.',
      table: { category: 'Appearance' },
    },
    hideIcon: {
      control: 'boolean',
      description: 'Hides the `mdi-check` and `mdi-close` thumb state icons.',
      table: { category: 'Appearance' },
    },
    labelPosition: {
      control: 'select',
      options: ['after', 'before'],
      description: 'Places the visible label after or before the switch track.',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the switch input as required for form submission.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses Vuetify thumb ripple feedback.',
      table: { category: 'Behavior' },
    },
    name: {
      control: 'text',
      description: 'Native HTML form `name` attribute.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables switch toggling and applies muted styling.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Keeps the switch focusable with `aria-disabled="true"` while blocking changes.',
      table: { category: 'State' },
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
      description: 'Explicit `aria-label` override (required when `label` is omitted).',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted when the switch is toggled on or off.',
      table: { category: 'Events' },
    },
    'onUpdate:modelValue': {
      action: 'update:modelValue',
      description: 'Emitted for Vue `v-model` boolean synchronization.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Auto-save drafts',
    checked: true,
    color: 'primary',
    size: 'md',
    labelPosition: 'after',
    hideIcon: false,
    required: false,
    disableRipple: false,
    disabled: false,
    disabledInteractive: false,
    onChange: fn(),
    'onUpdate:modelValue': fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive switch playground wired to Storybook Controls and `onChange` spy verification.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicSlideToggle },
    setup() {
      const checked = ref(Boolean(args.modelValue ?? args.checked ?? true));
      watch(
        () => args.checked,
        (next) => {
          if (next !== undefined) {
            checked.value = next;
          }
        },
      );
      return { args, checked };
    },
    template: `<MagicSlideToggle v-bind="args" v-model="checked" />`,
  }),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByLabelText(/Auto-save drafts/i);
    await expect(toggle).toBeChecked();
    await userEvent.click(toggle);
    await expect(args.onChange).toHaveBeenCalledWith(false);
  },
};

/**
 * Compares checked vs unchecked switches, thumb icons vs `hideIcon`, and `labelPosition="before"`.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicSlideToggle },
    template: `
      <div class="d-flex flex-wrap ga-6 align-center">
        <MagicSlideToggle label="On (With Icon)" :checked="true" color="primary" />
        <MagicSlideToggle label="Off (With Icon)" :checked="false" color="primary" />
        <MagicSlideToggle label="On (No Icon)" :checked="true" hide-icon color="success" />
        <MagicSlideToggle label="Label Before" :checked="true" label-position="before" color="secondary" />
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` densities (`xs`..`xl`) and all 7 semantic `ColorIntent` tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicSlideToggle },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-5 align-center">
          <MagicSlideToggle label="XS" size="xs" :checked="true" />
          <MagicSlideToggle label="SM" size="sm" :checked="true" />
          <MagicSlideToggle label="MD" size="md" :checked="true" />
          <MagicSlideToggle label="LG" size="lg" :checked="true" />
          <MagicSlideToggle label="XL" size="xl" :checked="true" />
        </div>
        <div class="d-flex flex-wrap ga-5 align-center">
          <MagicSlideToggle label="Primary" color="primary" :checked="true" />
          <MagicSlideToggle label="Secondary" color="secondary" :checked="true" />
          <MagicSlideToggle label="Tertiary" color="tertiary" :checked="true" />
          <MagicSlideToggle label="Success" color="success" :checked="true" />
          <MagicSlideToggle label="Warning" color="warning" :checked="true" />
          <MagicSlideToggle label="Error" color="error" :checked="true" />
          <MagicSlideToggle label="Neutral" color="neutral" :checked="true" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful notification preferences panel verifying live `v-model` toggling.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicSlideToggle },
    setup() {
      const emailAlerts = ref(true);
      const pushAlerts = ref(false);
      const compactMode = ref(false);
      return { emailAlerts, pushAlerts, compactMode };
    },
    template: `
      <div class="d-flex flex-column ga-2" style="max-width: 320px;">
        <MagicSlideToggle v-model="emailAlerts" label="Email notifications" color="primary" />
        <MagicSlideToggle v-model="pushAlerts" label="Push notifications" color="secondary" />
        <MagicSlideToggle v-model="compactMode" label="Compact density" color="tertiary" hide-icon />
        <div class="text-caption pt-2">
          Email: {{ emailAlerts ? 'ON' : 'OFF' }} |
          Push: {{ pushAlerts ? 'ON' : 'OFF' }} |
          Compact: {{ compactMode ? 'ON' : 'OFF' }}
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Push: OFF/)).toBeInTheDocument();
    await userEvent.click(canvas.getByLabelText(/Push notifications/i));
    await expect(canvas.getByText(/Push: ON/)).toBeInTheDocument();
  },
};

/**
 * Showcases `disabled` (on and off) and focusable `disabledInteractive` (`aria-disabled="true"`).
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicSlideToggle },
    template: `
      <div class="d-flex flex-wrap ga-6 align-center">
        <MagicSlideToggle label="Disabled On" :checked="true" disabled />
        <MagicSlideToggle label="Disabled Off" :checked="false" disabled />
        <MagicSlideToggle
          label="Disabled Interactive"
          :checked="true"
          disabled
          disabled-interactive
          color="secondary"
        />
      </div>
    `,
  }),
};

/**
 * Exercises standalone `ariaLabel`-only switches without visible labels, `required` switches,
 * and long multi-line text labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicSlideToggle },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 420px;">
        <div class="d-flex align-center ga-3">
          <MagicSlideToggle :checked="true" color="success" aria-label="Standalone Airplane Mode toggle" />
          <span class="text-caption">Label-free switch with explicit aria-label</span>
        </div>
        <MagicSlideToggle
          label="Enable emergency maintenance read-only lockdown across all regions"
          :checked="true"
          required
          color="error"
        />
      </div>
    `,
  }),
};

/**
 * Composes trailing `MagicSlideToggle` controls inside a Material 3 feature-flags settings card.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicSlideToggle },
    setup() {
      const sso = ref(true);
      const audit = ref(true);
      const beta = ref(false);
      return { sso, audit, beta };
    },
    template: `
      <v-sheet border rounded="lg" class="pa-4 d-flex flex-column ga-3" style="max-width: 420px;">
        <div class="d-flex justify-space-between align-center">
          <div>
            <div class="text-subtitle-2">SAML Single Sign-On</div>
            <div class="text-caption">Require IdP authentication for workspace members</div>
          </div>
          <MagicSlideToggle v-model="sso" color="primary" aria-label="SAML Single Sign-On" />
        </div>
        <v-divider />
        <div class="d-flex justify-space-between align-center">
          <div>
            <div class="text-subtitle-2">Immutable Audit Stream</div>
            <div class="text-caption">Export security events in real time</div>
          </div>
          <MagicSlideToggle v-model="audit" color="success" aria-label="Immutable Audit Stream" />
        </div>
        <v-divider />
        <div class="d-flex justify-space-between align-center">
          <div>
            <div class="text-subtitle-2">Experimental AI Previews</div>
            <div class="text-caption">Opt into early agentic workflows</div>
          </div>
          <MagicSlideToggle v-model="beta" color="tertiary" hide-icon aria-label="Experimental AI Previews" />
        </div>
      </v-sheet>
    `,
  }),
};

/**
 * Verifies switch track, thumb icon, and label contrast under the Material 3 dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicSlideToggle },
    template: `
      <div class="d-flex flex-wrap ga-6 align-center pa-2">
        <MagicSlideToggle label="Primary On" :checked="true" color="primary" />
        <MagicSlideToggle label="Unchecked" :checked="false" color="neutral" />
        <MagicSlideToggle label="Success No Icon" :checked="true" hide-icon color="success" />
        <MagicSlideToggle label="Error Lockdown" :checked="true" color="error" />
      </div>
    `,
  }),
};
