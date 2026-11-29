import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicButton from './MagicButton.vue';

/**
 * `MagicButton` wraps Vuetify 3's `v-btn` across all Material 3 emphasis levels,
 * floating action button (`fab`, `mini-fab`, `extended-fab`) and icon-only kinds,
 * corner shapes, semantic color intents, and accessible loading/disabled states.
 *
 * - **Variants**: `filled`, `tonal`, `outlined`, `elevated`, `text`.
 * - **Kinds**: `default`, `icon`, `fab`, `mini-fab`, `extended-fab`.
 * - **Shapes & Sizes**: `default` / `square` / `rounded` / `pill` and `xs`..`xl`.
 * - **References**:
 *   - [Material 3 Buttons](https://m3.material.io/components/buttons/overview)
 *   - [Vuetify 3 Buttons (`v-btn`)](https://vuetifyjs.com/en/components/buttons/)
 */
const meta: Meta<typeof MagicButton> = {
  title: 'Atoms/Button',
  component: MagicButton,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicButton` unifies standard Material 3 buttons, icon buttons, and floating action buttons (`fab`, `mini-fab`, `extended-fab`) on top of Vuetify 3 `v-btn` with full keyboard, loading, and `disabledInteractive` ARIA support.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible button label (used as accessible fallback for icon/FAB kinds).',
      table: { category: 'Content' },
    },
    variant: {
      control: 'select',
      options: ['filled', 'tonal', 'outlined', 'elevated', 'text'],
      description: 'Material 3 visual emphasis style.',
      table: { category: 'Appearance' },
    },
    kind: {
      control: 'select',
      options: ['default', 'icon', 'fab', 'mini-fab', 'extended-fab'],
      description: 'Polymorphic button archetype (`default`, `icon`, or FAB variants).',
      table: { category: 'Appearance' },
    },
    shape: {
      control: 'select',
      options: ['default', 'square', 'rounded', 'pill'],
      description: 'Corner border-radius preset.',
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
      description: 'Semantic Material 3 palette intent.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    leadingIcon: {
      control: 'text',
      description: 'MDI icon name rendered before the label (or as the solo glyph for icon/FAB kinds).',
      table: { category: 'Content' },
    },
    trailingIcon: {
      control: 'text',
      description: 'MDI icon name rendered after the label.',
      table: { category: 'Content' },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Expands the button to 100% of its parent container width.',
      table: { category: 'Layout' },
    },
    loading: {
      control: 'boolean',
      description: 'Displays an indeterminate progress spinner and blocks duplicate clicks.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables activation and applies muted styling.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Keeps the button focusable with `aria-disabled="true"` for tooltip accessibility.',
      table: { category: 'State' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses Vuetify press ripple feedback.',
      table: { category: 'Behavior' },
    },
    type: {
      control: 'select',
      options: ['button', 'submit', 'reset'],
      description: 'Native HTML button `type` attribute.',
      table: { category: 'Behavior' },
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
      description: 'Explicit `aria-label` override for screen readers.',
      table: { category: 'Accessibility' },
    },
    onClick: {
      action: 'click',
      description: 'Emitted when an enabled, non-loading button is clicked.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Filled Button',
    variant: 'filled',
    color: 'primary',
    size: 'md',
    kind: 'default',
    shape: 'default',
    loading: false,
    disabled: false,
    disabledInteractive: false,
    disableRipple: false,
    fullWidth: false,
    type: 'button',
    onClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls with automated click spy verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Filled Button' });
    await expect(btn).toBeEnabled();
    await userEvent.click(btn);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/**
 * Side-by-side comparison of all 5 Material 3 emphasis variants (`filled`, `tonal`,
 * `outlined`, `elevated`, `text`) and all 4 corner shapes.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicButton },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicButton label="Filled" variant="filled" />
          <MagicButton label="Tonal" variant="tonal" />
          <MagicButton label="Outlined" variant="outlined" />
          <MagicButton label="Elevated" variant="elevated" />
          <MagicButton label="Text" variant="text" />
        </div>
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicButton label="Default Shape" shape="default" variant="tonal" />
          <MagicButton label="Square" shape="square" variant="tonal" />
          <MagicButton label="Rounded" shape="rounded" variant="tonal" />
          <MagicButton label="Pill" shape="pill" variant="tonal" />
        </div>
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) and all 7 semantic `ColorIntent` tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicButton },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicButton label="XS" size="xs" />
          <MagicButton label="SM" size="sm" />
          <MagicButton label="MD" size="md" />
          <MagicButton label="LG" size="lg" />
          <MagicButton label="XL" size="xl" />
        </div>
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicButton label="Primary" color="primary" />
          <MagicButton label="Secondary" color="secondary" />
          <MagicButton label="Tertiary" color="tertiary" />
          <MagicButton label="Success" color="success" />
          <MagicButton label="Warning" color="warning" />
          <MagicButton label="Error" color="error" />
          <MagicButton label="Neutral" color="neutral" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful interactive counter demonstrating live click handling alongside blocked disabled clicks.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicButton },
    setup() {
      const clicks = ref(0);
      const increment = () => {
        clicks.value += 1;
      };
      const reset = () => {
        clicks.value = 0;
      };
      return { clicks, increment, reset };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <div class="d-flex flex-wrap ga-3 align-center">
          <MagicButton label="Save Draft" leading-icon="content-save" @click="increment" />
          <MagicButton label="Reset" variant="outlined" color="secondary" @click="reset" />
        </div>
        <span class="text-caption">Total saves triggered: {{ clicks }}</span>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Total saves triggered: 0')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: /Save Draft/i }));
    await expect(canvas.getByText('Total saves triggered: 1')).toBeInTheDocument();
  },
};

/**
 * Showcases `disabled`, focusable `disabledInteractive` (`aria-disabled="true"`), and `loading` states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicButton },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Disabled" disabled />
        <MagicButton label="Disabled Outlined" variant="outlined" disabled />
        <MagicButton label="Disabled Interactive" variant="tonal" disabled disabled-interactive />
        <MagicButton label="Uploading..." loading color="tertiary" />
      </div>
    `,
  }),
};

/**
 * Exercises full-width block layout, long overflowing label text, and icon-only ARIA labeling.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicButton },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 380px;">
        <MagicButton label="Delete Workspace Permanently" color="error" leading-icon="alert-circle" full-width />
        <MagicButton
          label="Confirm Long Localization Action Label Without Wrapping Overflow"
          variant="outlined"
          color="warning"
          full-width
        />
      </div>
    `,
  }),
};

/**
 * Showcases leading/trailing icons, `icon` buttons, `fab`, `mini-fab`, `extended-fab`, and custom slots.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicButton },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Approve" leading-icon="check" color="success" />
        <MagicButton label="Continue" trailing-icon="arrow-right" variant="outlined" />
        <MagicButton label="Favorite" kind="icon" leading-icon="heart" color="error" variant="tonal" />
        <MagicButton label="Create" kind="fab" leading-icon="plus" color="primary" />
        <MagicButton label="Edit" kind="mini-fab" leading-icon="pencil" color="secondary" />
        <MagicButton label="Compose" kind="extended-fab" leading-icon="email-edit" color="tertiary" />
        <MagicButton label="Custom Slot Label" variant="tonal" color="primary">
          <template #prepend><span aria-hidden="true">✨</span></template>
        </MagicButton>
      </div>
    `,
  }),
};

/**
 * Verifies contrast and elevation across Material 3 variants under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicButton },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center">
        <MagicButton label="Filled" variant="filled" color="primary" />
        <MagicButton label="Tonal" variant="tonal" color="secondary" />
        <MagicButton label="Outlined" variant="outlined" color="tertiary" />
        <MagicButton label="Error" variant="filled" color="error" leading-icon="delete" />
      </div>
    `,
  }),
};
