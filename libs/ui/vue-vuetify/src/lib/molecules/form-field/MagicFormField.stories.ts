import { computed, ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicTextInput from '../../atoms/text-input/MagicTextInput.vue';
import MagicFormField from './MagicFormField.vue';

/**
 * `MagicFormField` provides a standardized label, control wrapper, and validation/helper
 * subscript shell around form input atoms such as `MagicTextInput` and `MagicDatePicker`.
 *
 * - **Subscript Sizing**: `fixed` reserves vertical space (`1.25rem`) to prevent layout shift when errors appear; `dynamic` collapses when empty.
 * - **Accessibility**: Announces `errorText` via `role="alert"` and hides decorative `*` required markers from screen readers (`aria-hidden="true"`).
 * - **Slots**: `#label`, `#default` (projected input control), `#hint`, and `#error`.
 * - **References**:
 *   - [Material 3 Text Fields & Supporting Text](https://m3.material.io/components/text-fields/overview)
 *   - [Vuetify 3 Inputs & Validation (`v-input`)](https://vuetifyjs.com/en/components/inputs/)
 */
const meta: Meta<typeof MagicFormField> = {
  title: 'Molecules/FormField',
  component: MagicFormField,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicFormField` pairs an accessible `<label>` (with optional required asterisk) and a `fixed` or `dynamic` helper/error subscript area around any projected Vuetify or Magic form control atom.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Field heading rendered above the projected control (can also be overridden via the `#label` slot).',
      table: { category: 'Content' },
    },
    hint: {
      control: 'text',
      description: 'Supporting helper text displayed beneath the control when `errorText` is absent (or overridden via `#hint`).',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'filled'],
      description: 'Visual shell appearance modifier class (`outlined` or `filled`).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic typography scale applied to the form field container.',
      table: { category: 'Appearance' },
    },
    hideRequiredMarker: {
      control: 'boolean',
      description: 'Suppresses the red `*` indicator even when `required` is `true`.',
      table: { category: 'Appearance' },
    },
    floatLabel: {
      control: 'select',
      options: ['auto', 'always'],
      description: 'Label floating preference contract token.',
      table: { category: 'Behavior' },
    },
    subscriptSizing: {
      control: 'select',
      options: ['fixed', 'dynamic'],
      description: 'Reserves fixed subscript height (`fixed`) to avoid layout shift, or collapses when empty (`dynamic`).',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the field as mandatory and displays `*` unless `hideRequiredMarker` is set.',
      table: { category: 'State' },
    },
    errorText: {
      control: 'text',
      description: 'Validation error message rendered with `role="alert"`, superseding `hint`.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional wrapper DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` when rendering without a visible `label`.',
      table: { category: 'Accessibility' },
    },
    default: {
      control: false,
      description: 'Default control slot projecting `MagicTextInput`, `MagicDatePicker`, or custom inputs.',
      table: { category: 'Slots' },
    },
    error: {
      control: false,
      description: 'Custom `#error` slot rendered inside the subscript area when `errorText` is truthy.',
      table: { category: 'Slots' },
    },
  },
  args: {
    label: 'Project Name',
    hint: 'Use kebab-case (e.g., showcase-portal)',
    appearance: 'outlined',
    size: 'md',
    floatLabel: 'auto',
    subscriptSizing: 'fixed',
    required: true,
    hideRequiredMarker: false,
  },
  render: (args) => ({
    components: { MagicFormField, MagicTextInput },
    setup: () => ({ args }),
    template: `
      <div style="max-width: 380px;">
        <MagicFormField v-bind="args">
          <MagicTextInput placeholder="showcase-portal" />
        </MagicFormField>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to Storybook Controls verifying label rendering.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Project Name/i)).toBeTruthy();
  },
};

/**
 * Side-by-side comparison of `outlined` vs `filled` appearances, `fixed` vs `dynamic` subscript sizing,
 * and `hideRequiredMarker`.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 380px;">
        <MagicFormField label="Outlined Field" appearance="outlined" hint="Outlined shell with fixed subscript" required>
          <MagicTextInput placeholder="Outlined" />
        </MagicFormField>
        <MagicFormField label="Filled Field" appearance="filled" hint="Filled shell with hidden required marker" required hide-required-marker>
          <MagicTextInput variant="filled" placeholder="Filled" />
        </MagicFormField>
        <MagicFormField label="Dynamic Subscript Field" subscript-sizing="dynamic">
          <MagicTextInput placeholder="No reserved bottom space when hint is empty" />
        </MagicFormField>
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` typography/density tiers (`xs`..`xl`) with matching `MagicTextInput` sizes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 380px;">
        <MagicFormField label="Extra Small (XS)" size="xs" hint="Compact xs caption">
          <MagicTextInput size="xs" placeholder="xs" />
        </MagicFormField>
        <MagicFormField label="Small (SM)" size="sm" hint="Dense sm field">
          <MagicTextInput size="sm" placeholder="sm" />
        </MagicFormField>
        <MagicFormField label="Medium (MD)" size="md" hint="Default md field">
          <MagicTextInput size="md" placeholder="md" />
        </MagicFormField>
        <MagicFormField label="Large (LG)" size="lg" hint="Spacious lg field">
          <MagicTextInput size="lg" placeholder="lg" />
        </MagicFormField>
        <MagicFormField label="Extra Large (XL)" size="xl" hint="Prominent xl field">
          <MagicTextInput size="xl" placeholder="xl" />
        </MagicFormField>
      </div>
    `,
  }),
};

/**
 * Stateful real-time kebab-case validator demonstrating seamless transition between `hint` and `errorText`.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    setup() {
      const slug = ref('Invalid Slug!');
      const error = computed(() =>
        slug.value && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug.value)
          ? 'Only lowercase letters, digits, and single hyphens are allowed.'
          : undefined,
      );
      return { slug, error };
    },
    template: `
      <div style="max-width: 380px;">
        <MagicFormField
          label="Package Slug"
          hint="Valid kebab-case identifier."
          :error-text="error"
          required
        >
          <MagicTextInput v-model="slug" placeholder="ui-vue-vuetify" />
        </MagicFormField>
      </div>
    `,
  }),
};

/**
 * Showcases disabled projected inputs across `outlined` and `filled` shells.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 380px;">
        <MagicFormField label="Locked Organization ID" hint="Managed by enterprise SSO">
          <MagicTextInput disabled placeholder="org_mono_magic_prod" />
        </MagicFormField>
        <MagicFormField label="Provisioning Endpoint" appearance="filled" hint="Generating TLS certificate...">
          <MagicTextInput disabled variant="filled" placeholder="https://preview.mono-magic.dev" />
        </MagicFormField>
      </div>
    `,
  }),
};

/**
 * Exercises `errorText` (`role="alert"`) superseding `hint` and long wrapping validation messages.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 340px;">
        <MagicFormField
          label="Project Name"
          hint="This hint is hidden while errorText is active"
          error-text="Project name is required"
          required
        >
          <MagicTextInput placeholder="showcase-portal" />
        </MagicFormField>
        <MagicFormField
          label="Long Localization Field Label Wrapping Cleanly Across Multiple Lines"
          error-text="Detailed validation failure explaining character limits, reserved prefixes, and remediation steps without clipping."
          required
        >
          <MagicTextInput placeholder="--reserved-prefix" />
        </MagicFormField>
      </div>
    `,
  }),
};

/**
 * Demonstrates custom `#label`, `#hint`, and `#error` slots alongside projected controls.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    setup() {
      const bio = ref('Polyglot monorepo architecture');
      return { bio };
    },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 380px;">
        <MagicFormField>
          <template #label>
            <div class="d-flex align-center justify-space-between">
              <strong>Custom Label Slot</strong>
              <span class="text-caption text-medium-emphasis">Optional</span>
            </div>
          </template>
          <MagicTextInput v-model="bio" placeholder="Short summary" />
          <template #hint>
            <div class="d-flex justify-space-between text-medium-emphasis">
              <span>Custom hint slot</span>
              <span>{{ bio.length }}/80</span>
            </div>
          </template>
        </MagicFormField>
        <MagicFormField error-text="Token expired">
          <template #label><strong>API Token</strong></template>
          <MagicTextInput placeholder="mm_live_expired" />
          <template #error>
            <span class="text-error font-weight-medium" role="alert">Custom #error slot: Rotate token in Settings.</span>
          </template>
        </MagicFormField>
      </div>
    `,
  }),
};

/**
 * Verifies label, required marker, helper hint, and alert error contrast under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicFormField, MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 380px;">
        <MagicFormField label="Dark Outlined Field" hint="Readable medium-emphasis hint" required>
          <MagicTextInput placeholder="showcase-portal" />
        </MagicFormField>
        <MagicFormField label="Dark Error Field" error-text="Namespace already exists" appearance="filled" required>
          <MagicTextInput variant="filled" placeholder="duplicate-ns" />
        </MagicFormField>
      </div>
    `,
  }),
};
