import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicSlideToggle from './MagicSlideToggle.svelte';
import SlideToggleStoryDemo from './SlideToggleStoryDemo.svelte';

/**
 * `MagicSlideToggle` wraps Bits UI's `Switch.Root` and `Switch.Thumb` with Material 3
 * track/thumb geometry, optional state glyphs (`✓` / `×`), and Tailwind CSS v4 tokens.
 *
 * - **Thumb Icons & Labels**: Built-in `✓`/`×` thumb state icons (collapsible via `hideIcon`) and `after`/`before` label placement.
 * - **Accessibility & Forms**: `role="switch"` semantics, `$bindable()` `checked`, `disabledInteractive` read-only focus, and `required`/`name` form attributes.
 * - **Sizes & Intents**: `xs`..`xl` across all 7 semantic `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Switch](https://m3.material.io/components/switch/overview)
 *   - [Bits UI Switch](https://bits-ui.com/docs/components/switch)
 */
const meta: Meta<typeof MagicSlideToggle> = {
  title: 'Atoms/SlideToggle',
  component: MagicSlideToggle,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicSlideToggle` delivers Material 3 binary toggle switches on top of Bits UI `Switch.Root` with animated thumb translation, state icons, and `$bindable()` boolean state.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible label rendered alongside the switch track.',
      table: { category: 'Content' },
    },
    checked: {
      control: 'boolean',
      description: 'Controlled or `$bindable()` on/off switch state.',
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
      description: 'Semantic Material 3 color intent applied to the active track and focus ring.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset scaling track, thumb, and label.',
      table: { category: 'Appearance' },
    },
    hideIcon: {
      control: 'boolean',
      description: 'Omits the `✓` / `×` state glyph inside the sliding thumb.',
      table: { category: 'Appearance' },
    },
    labelPosition: {
      control: 'select',
      options: ['after', 'before'],
      description: 'Renders the text label after or before the switch track.',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the switch required and appends a semantic `*` indicator.',
      table: { category: 'Behavior' },
    },
    name: {
      control: 'text',
      description: 'Form field `name` forwarded to `Switch.Root`.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses ripple/press feedback metadata (`data-disable-ripple`).',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables switch toggling and lowers opacity.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Preserves keyboard focusability while marking `aria-disabled="true"` and blocking state changes.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` forwarded to `Switch.Root`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-slide-toggle` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override when `label` is omitted.',
      table: { category: 'Accessibility' },
    },
    onchange: {
      action: 'onchange',
      description: 'Invoked with the next boolean `checked` state when toggled.',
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
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls with automated switch toggle spy verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('switch', { name: 'Auto-save drafts' });
    await expect(toggle).toBeEnabled();
    await userEvent.click(toggle);
    await expect(args.onchange).toHaveBeenCalledWith(false);
  },
};

/**
 * Side-by-side comparison of checked/unchecked states, thumb icon visibility (`hideIcon`), `labelPosition: 'before'`, and `required`.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlideToggle,
      layout: 'row',
      items: [
        { props: { testId: 'sw-on', label: 'Checked (Icon)', checked: true } },
        { props: { testId: 'sw-off', label: 'Unchecked (Icon)', checked: false } },
        { props: { testId: 'sw-no-icon', label: 'No Thumb Icon', checked: true, hideIcon: true, color: 'secondary' } },
        { props: { testId: 'sw-before', label: 'Label Before', checked: true, labelPosition: 'before', color: 'tertiary' } },
        { props: { testId: 'sw-req', label: 'Required', checked: true, required: true } },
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
      component: MagicSlideToggle,
      layout: 'row',
      items: [
        { props: { testId: 'sw-xs', label: 'XS', size: 'xs', checked: true } },
        { props: { testId: 'sw-sm', label: 'SM', size: 'sm', checked: true } },
        { props: { testId: 'sw-md', label: 'MD', size: 'md', checked: true } },
        { props: { testId: 'sw-lg', label: 'LG', size: 'lg', checked: true } },
        { props: { testId: 'sw-xl', label: 'XL', size: 'xl', checked: true } },
        { props: { testId: 'sw-pri', label: 'Primary', color: 'primary', checked: true } },
        { props: { testId: 'sw-sec', label: 'Secondary', color: 'secondary', checked: true } },
        { props: { testId: 'sw-ter', label: 'Tertiary', color: 'tertiary', checked: true } },
        { props: { testId: 'sw-suc', label: 'Success', color: 'success', checked: true } },
        { props: { testId: 'sw-warn', label: 'Warning', color: 'warning', checked: true } },
        { props: { testId: 'sw-err', label: 'Error', color: 'error', checked: true } },
        { props: { testId: 'sw-neu', label: 'Neutral', color: 'neutral', checked: true } },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 notification preferences panel with automated switch toggle assertions.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: SlideToggleStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('push-switch-control'));
    await expect(canvas.getByTestId('switch-demo-status')).toHaveTextContent(
      'Email: ON | Push: ON | Compact: OFF',
    );
  },
};

/**
 * Showcases `disabled` (checked & unchecked) and focusable `disabledInteractive` switches.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlideToggle,
      layout: 'row',
      items: [
        { props: { testId: 'sw-dis-off', label: 'Disabled Off', checked: false, disabled: true } },
        { props: { testId: 'sw-dis-on', label: 'Disabled On', checked: true, disabled: true } },
        {
          props: {
            testId: 'sw-dis-int',
            label: 'Disabled Interactive',
            checked: true,
            color: 'secondary',
            disabled: true,
            disabledInteractive: true,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `error` maintenance kill-switches, label-less table switches (`ariaLabel`), and long setting labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlideToggle,
      layout: 'column',
      items: [
        {
          label: 'Emergency Read-Only Lockdown Switch',
          props: {
            testId: 'sw-edge-err',
            label: 'Enforce cluster-wide maintenance lockdown',
            color: 'error',
            required: true,
            checked: true,
          },
        },
        {
          label: 'Standalone Label-less Control (ariaLabel)',
          props: {
            testId: 'sw-edge-nolabel',
            label: '',
            ariaLabel: 'Toggle webhook endpoint',
            checked: true,
            color: 'success',
          },
        },
        {
          label: 'Extended Multi-Word Preference Description',
          props: {
            testId: 'sw-edge-long',
            label: 'Automatically replicate encrypted backups across secondary availability zones overnight',
            color: 'warning',
            checked: false,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises reverse-aligned settings rows (`labelPosition="before"`), compact `hideIcon` switches, and form `name` bindings.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlideToggle,
      layout: 'column',
      items: [
        {
          label: 'Settings Row (Label Before + Success Intent)',
          props: {
            testId: 'sw-comp-sso',
            name: 'sso_enforced',
            label: 'Require SAML 2.0 Single Sign-On',
            labelPosition: 'before',
            color: 'success',
            checked: true,
          },
        },
        {
          label: 'Minimalist Compact Toggle (SM + No Icon)',
          props: {
            testId: 'sw-comp-min',
            name: 'telemetry_enabled',
            label: 'Anonymous diagnostics',
            size: 'sm',
            hideIcon: true,
            color: 'tertiary',
            checked: true,
          },
        },
      ],
    },
  }),
};

/**
 * Verifies active track saturation, thumb contrast, and unchecked track visibility under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlideToggle,
      layout: 'row',
      items: [
        { props: { testId: 'dark-sw-off', label: 'Off', checked: false } },
        { props: { testId: 'dark-sw-pri', label: 'Primary', checked: true, color: 'primary' } },
        { props: { testId: 'dark-sw-suc', label: 'Success', checked: true, color: 'success' } },
        { props: { testId: 'dark-sw-err', label: 'Error', checked: true, color: 'error' } },
      ],
    },
  }),
};
