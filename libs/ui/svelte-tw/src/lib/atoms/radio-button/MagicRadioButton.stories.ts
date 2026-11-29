import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicRadioButton from './MagicRadioButton.svelte';
import RadioButtonStoryDemo from './RadioButtonStoryDemo.svelte';

const THEME_OPTIONS = [
  { value: 'light', label: 'Light Theme' },
  { value: 'dark', label: 'Dark Theme' },
  { value: 'system', label: 'System Default' },
] as const;

const DENSITY_OPTIONS = [
  { value: 'compact', label: 'Compact' },
  { value: 'standard', label: 'Standard' },
] as const;

/**
 * `MagicRadioButton` wraps Bits UI's `RadioGroup.Root` and `RadioGroup.Item` with
 * Material 3 outer ring / inner dot indicators and Tailwind CSS v4 semantic tokens.
 *
 * - **Orientations & Label Placement**: Vertical stack (`vertical: true`) or horizontal inline (`vertical: false`), plus group-level and per-option `labelPosition` (`after` / `before`).
 * - **Accessibility & Forms**: Keyboard arrow navigation via Bits UI `RadioGroup`, `$bindable()` `value`, `disabledInteractive` read-only focus, and native `name` / `required` support.
 * - **Sizes & Intents**: `xs`..`xl` across all 7 semantic `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Radio Button](https://m3.material.io/components/radio-button/overview)
 *   - [Bits UI Radio Group](https://bits-ui.com/docs/components/radio-group)
 */
const meta: Meta<typeof MagicRadioButton> = {
  title: 'Atoms/RadioButton',
  component: MagicRadioButton,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicRadioButton` renders accessible single-choice `radiogroup` controls on top of Bits UI `RadioGroup.Root` with `$bindable()` selection, vertical/horizontal orientation, and Material 3 color intents.',
      },
    },
  },
  argTypes: {
    options: {
      control: 'object',
      description: 'Array of radio option descriptors (`value`, `label`, `disabled`, `labelPosition`, `required`).',
      table: { category: 'Content' },
    },
    value: {
      control: 'text',
      description: 'Currently selected option `value`; supports two-way `bind:value`.',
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
      description: 'Semantic Material 3 color intent applied to active radio rings and dots.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset scaling outer ring, inner dot, and label.',
      table: { category: 'Appearance' },
    },
    vertical: {
      control: 'boolean',
      description: 'Stacks options vertically when `true`, or inline horizontally when `false`.',
      table: { category: 'Layout' },
    },
    labelPosition: {
      control: 'select',
      options: ['after', 'before'],
      description: 'Default placement of option labels relative to the radio indicator.',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the radio group required and appends a semantic `*` indicator.',
      table: { category: 'Behavior' },
    },
    name: {
      control: 'text',
      description: 'Form field `name` forwarded to `RadioGroup.Root`.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses ripple/press feedback metadata (`data-disable-ripple`).',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all options in the radio group.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Marks the group `readonly` while preserving keyboard focusability.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` forwarded to `RadioGroup.Root`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-radio-button` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible `aria-label` on the `radiogroup` container.',
      table: { category: 'Accessibility' },
    },
    onchange: {
      action: 'onchange',
      description: 'Invoked with the newly selected option string value.',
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
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls with automated radio selection spy verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const darkRadio = canvas.getByRole('radio', { name: 'Dark Theme' });
    await expect(darkRadio).toBeEnabled();
    await userEvent.click(darkRadio);
    await expect(args.onchange).toHaveBeenCalledWith('dark');
  },
};

/**
 * Side-by-side comparison of vertical stack, horizontal inline, `labelPosition: 'before'`, and `required` groups.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRadioButton,
      layout: 'grid',
      items: [
        {
          label: 'Vertical Stack (Default)',
          props: { testId: 'radio-var-vert', options: THEME_OPTIONS, value: 'light', vertical: true },
        },
        {
          label: 'Horizontal Inline',
          props: { testId: 'radio-var-horiz', options: THEME_OPTIONS, value: 'dark', vertical: false, color: 'secondary' },
        },
        {
          label: 'Label Before Control',
          props: { testId: 'radio-var-before', options: DENSITY_OPTIONS, value: 'standard', labelPosition: 'before', color: 'tertiary' },
        },
        {
          label: 'Required Selection',
          props: { testId: 'radio-var-req', options: DENSITY_OPTIONS, value: 'compact', required: true },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) alongside all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRadioButton,
      layout: 'grid',
      items: [
        { label: 'Size XS', props: { testId: 'radio-xs', options: DENSITY_OPTIONS, value: 'compact', vertical: false, size: 'xs' } },
        { label: 'Size SM', props: { testId: 'radio-sm', options: DENSITY_OPTIONS, value: 'compact', vertical: false, size: 'sm' } },
        { label: 'Size MD', props: { testId: 'radio-md', options: DENSITY_OPTIONS, value: 'compact', vertical: false, size: 'md' } },
        { label: 'Size LG', props: { testId: 'radio-lg', options: DENSITY_OPTIONS, value: 'compact', vertical: false, size: 'lg' } },
        { label: 'Size XL', props: { testId: 'radio-xl', options: DENSITY_OPTIONS, value: 'compact', vertical: false, size: 'xl' } },
        { label: 'Primary', props: { testId: 'radio-c-pri', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'primary' } },
        { label: 'Secondary', props: { testId: 'radio-c-sec', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'secondary' } },
        { label: 'Tertiary', props: { testId: 'radio-c-ter', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'tertiary' } },
        { label: 'Success', props: { testId: 'radio-c-suc', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'success' } },
        { label: 'Warning', props: { testId: 'radio-c-warn', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'warning' } },
        { label: 'Error', props: { testId: 'radio-c-err', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'error' } },
        { label: 'Neutral', props: { testId: 'radio-c-neu', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'neutral' } },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 billing-plan and theme selector with automated Playwright radio assertions.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: RadioButtonStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('plan-radio-item-team'));
    await expect(canvas.getByTestId('radio-plan-status')).toHaveTextContent(
      'Selected plan: team',
    );
  },
};

/**
 * Showcases whole-group `disabled`, focusable `disabledInteractive`, and per-option `disabled` items.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRadioButton,
      layout: 'grid',
      items: [
        {
          label: 'Entire Radio Group Disabled',
          props: { testId: 'radio-dis-all', options: THEME_OPTIONS, value: 'system', disabled: true },
        },
        {
          label: 'Disabled Interactive (Read-Only Focusable)',
          props: {
            testId: 'radio-dis-int',
            options: THEME_OPTIONS,
            value: 'light',
            disabled: true,
            disabledInteractive: true,
          },
        },
        {
          label: 'Per-Option Unavailable Tier',
          props: {
            testId: 'radio-dis-item',
            value: 'pro',
            options: [
              { value: 'starter', label: 'Starter' },
              { value: 'pro', label: 'Professional' },
              { value: 'dedicated', label: 'Dedicated Cluster (Sold Out)', disabled: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises unselected initial state, `error` severity required choice, empty `options`, and long descriptive copy.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRadioButton,
      layout: 'column',
      items: [
        {
          label: 'Required Incident Escalation Policy (Error Intent)',
          props: {
            testId: 'radio-edge-err',
            color: 'error',
            required: true,
            value: 'page-oncall',
            options: [
              { value: 'page-oncall', label: 'Page primary SRE on-call immediately' },
              { value: 'slack-only', label: 'Post alert to #incidents channel only' },
            ],
          },
        },
        {
          label: 'Unselected Initial State & Long Option Labels',
          props: {
            testId: 'radio-edge-long',
            value: '',
            options: [
              {
                value: 'eu-central',
                label: 'EU Central (Frankfurt) — Strict GDPR Sovereign Data Residency',
              },
              {
                value: 'us-east',
                label: 'US East (Virginia) — Multi-Zone High-Throughput Compute Pool',
              },
            ],
          },
        },
        {
          label: 'Empty Options Fallback',
          props: { testId: 'radio-edge-empty', options: [], ariaLabel: 'Empty radio group' },
        },
      ],
    },
  }),
};

/**
 * Exercises per-option `labelPosition` overrides, per-option `required` markers, and named HTML form radio sets.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRadioButton,
      layout: 'column',
      items: [
        {
          label: 'Form-Bound Deployment Cadence Group',
          props: {
            testId: 'radio-comp-cadence',
            name: 'release-cadence',
            vertical: false,
            color: 'success',
            value: 'canary',
            options: [
              { value: 'canary', label: 'Canary 5%', required: true },
              { value: 'blue-green', label: 'Blue / Green' },
              { value: 'rolling', label: 'Rolling Update' },
            ],
          },
        },
        {
          label: 'Per-Option Label Placement Override',
          props: {
            testId: 'radio-comp-pos',
            vertical: false,
            color: 'tertiary',
            value: 'right',
            options: [
              { value: 'left', label: 'Label Before', labelPosition: 'before' },
              { value: 'right', label: 'Label After', labelPosition: 'after' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Verifies active radio ring and dot contrast across Material 3 semantic palettes under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRadioButton,
      layout: 'grid',
      items: [
        { props: { testId: 'dark-radio-pri', options: THEME_OPTIONS, value: 'dark', color: 'primary' } },
        { props: { testId: 'dark-radio-sec', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'secondary' } },
        { props: { testId: 'dark-radio-suc', options: DENSITY_OPTIONS, value: 'standard', vertical: false, color: 'success' } },
        { props: { testId: 'dark-radio-err', options: DENSITY_OPTIONS, value: 'compact', vertical: false, color: 'error' } },
      ],
    },
  }),
};
