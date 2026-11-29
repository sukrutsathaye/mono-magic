import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import ButtonStoryDemo from './ButtonStoryDemo.svelte';
import MagicButton from './MagicButton.svelte';

/**
 * `MagicButton` wraps Bits UI's `Button.Root` with Material 3 Tailwind CSS v4 tokens
 * across all 5 emphasis variants, 5 button kinds (`default`, `icon`, `fab`, `mini-fab`,
 * `extended-fab`), 4 corner shapes, 7 semantic color intents, and accessible loading /
 * `disabledInteractive` states.
 *
 * - **Variants**: `filled`, `tonal`, `outlined`, `elevated`, `text`.
 * - **Kinds**: `default`, `icon`, `fab`, `mini-fab`, `extended-fab`.
 * - **Shapes & Sizes**: `default` / `square` / `rounded` / `pill` and `xs`..`xl`.
 * - **References**:
 *   - [Material 3 Buttons](https://m3.material.io/components/buttons/overview)
 *   - [Bits UI Button](https://bits-ui.com/docs/components/button)
 */
const meta: Meta<typeof MagicButton> = {
  title: 'Atoms/Button',
  component: MagicButton,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicButton` delivers Material 3 standard buttons, icon buttons, and floating action buttons (`fab`, `mini-fab`, `extended-fab`) on top of Bits UI `Button.Root` and Tailwind CSS v4 semantic tokens.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible button label (and accessible fallback for icon-only / FAB kinds).',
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
      description: 'Semantic Material 3 color intent.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset.',
      table: { category: 'Appearance' },
    },
    leadingIcon: {
      control: 'text',
      description: 'Leading glyph or icon string rendered before the label.',
      table: { category: 'Content' },
    },
    trailingIcon: {
      control: 'text',
      description: 'Trailing glyph or icon string rendered after the label.',
      table: { category: 'Content' },
    },
    fullWidth: {
      control: 'boolean',
      description: 'Expands the button to 100% width of its container.',
      table: { category: 'Layout' },
    },
    loading: {
      control: 'boolean',
      description: 'Renders an inline SVG spinner and blocks click activation (`aria-busy="true"`).',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables click activation and lowers opacity.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Preserves keyboard focusability while setting `aria-disabled="true"`.',
      table: { category: 'State' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses active press scale feedback.',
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
      description: 'Deterministic `data-testid` attribute.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for assistive technology.',
      table: { category: 'Accessibility' },
    },
    onclick: {
      action: 'onclick',
      description: 'Invoked when an enabled, non-loading button is activated.',
      table: { category: 'Events' },
    },
    children: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` overriding `label`.',
      table: { category: 'Slots' },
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
    onclick: fn(),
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
    await expect(args.onclick).toHaveBeenCalledTimes(1);
  },
};

/**
 * Side-by-side comparison of all 5 Material 3 emphasis variants and 4 corner shapes.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButton,
      layout: 'row',
      items: [
        { props: { label: 'Filled', variant: 'filled' } },
        { props: { label: 'Tonal', variant: 'tonal' } },
        { props: { label: 'Outlined', variant: 'outlined' } },
        { props: { label: 'Elevated', variant: 'elevated' } },
        { props: { label: 'Text', variant: 'text' } },
        { props: { label: 'Square', shape: 'square', variant: 'tonal' } },
        { props: { label: 'Rounded', shape: 'rounded', variant: 'tonal' } },
        { props: { label: 'Pill', shape: 'pill', variant: 'tonal' } },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` tokens (`xs`..`xl`) alongside all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButton,
      layout: 'row',
      items: [
        { props: { label: 'XS', size: 'xs' } },
        { props: { label: 'SM', size: 'sm' } },
        { props: { label: 'MD', size: 'md' } },
        { props: { label: 'LG', size: 'lg' } },
        { props: { label: 'XL', size: 'xl' } },
        { props: { label: 'Primary', color: 'primary' } },
        { props: { label: 'Secondary', color: 'secondary' } },
        { props: { label: 'Tertiary', color: 'tertiary' } },
        { props: { label: 'Success', color: 'success' } },
        { props: { label: 'Warning', color: 'warning' } },
        { props: { label: 'Error', color: 'error' } },
        { props: { label: 'Neutral', color: 'neutral' } },
      ],
    },
  }),
};

/**
 * Stateful interactive Svelte 5 demo counter verifying live click updates and loading state transitions.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: ButtonStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const saveBtn = canvas.getByRole('button', { name: /Save Draft/ });
    await userEvent.click(saveBtn);
    await expect(canvas.getByTestId('button-demo-status')).toHaveTextContent(
      'Saves: 1 | Loading: false',
    );
  },
};

/**
 * Showcases `disabled`, focusable `disabledInteractive` (`aria-disabled="true"`), and `loading` states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButton,
      layout: 'row',
      items: [
        { props: { label: 'Disabled', disabled: true } },
        { props: { label: 'Disabled Outlined', variant: 'outlined', disabled: true } },
        {
          props: {
            label: 'Disabled Interactive',
            variant: 'tonal',
            disabled: true,
            disabledInteractive: true,
          },
        },
        { props: { label: 'Uploading...', loading: true, color: 'tertiary' } },
      ],
    },
  }),
};

/**
 * Exercises destructive error emphasis, full-width block buttons, and long label overflow resilience.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButton,
      layout: 'column',
      items: [
        {
          label: 'Destructive Full-Width Action',
          props: {
            label: 'Delete Workspace Permanently',
            color: 'error',
            leadingIcon: '⚠',
            fullWidth: true,
          },
        },
        {
          label: 'Long Label Resilience',
          props: {
            label: 'Confirm Extended Localization Action Label',
            variant: 'outlined',
            color: 'warning',
            fullWidth: true,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises leading/trailing icons, `icon`, `fab`, `mini-fab`, `extended-fab`, and Svelte 5 `Snippet` children.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButton,
      layout: 'row',
      items: [
        { props: { label: 'Approve', leadingIcon: '✓', color: 'success' } },
        { props: { label: 'Continue', trailingIcon: '→', variant: 'outlined' } },
        { props: { label: 'Favorite', kind: 'icon', leadingIcon: '♥', color: 'error', variant: 'tonal' } },
        { props: { label: 'Create', kind: 'fab', leadingIcon: '+', color: 'primary' } },
        { props: { label: 'Edit', kind: 'mini-fab', leadingIcon: '✎', color: 'secondary' } },
        { props: { label: 'Compose', kind: 'extended-fab', leadingIcon: '✉', color: 'tertiary' } },
        {
          props: {
            variant: 'tonal',
            color: 'primary',
            children: createRawSnippet(() => ({
              render: () => '<span>✨ Custom Snippet</span>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies contrast and surface elevation across Material 3 variants under dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButton,
      layout: 'row',
      items: [
        { props: { label: 'Filled', variant: 'filled', color: 'primary' } },
        { props: { label: 'Tonal', variant: 'tonal', color: 'secondary' } },
        { props: { label: 'Outlined', variant: 'outlined', color: 'tertiary' } },
        { props: { label: 'Delete', variant: 'filled', color: 'error', leadingIcon: '✕' } },
      ],
    },
  }),
};
