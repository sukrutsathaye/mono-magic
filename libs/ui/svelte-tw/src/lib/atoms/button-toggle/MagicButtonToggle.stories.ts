import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import ButtonToggleStoryDemo from './ButtonToggleStoryDemo.svelte';
import MagicButtonToggle from './MagicButtonToggle.svelte';

const ALIGN_OPTIONS = [
  { value: 'left', label: 'Left', icon: '⬅' },
  { value: 'center', label: 'Center', icon: '⬌' },
  { value: 'right', label: 'Right', icon: '➡' },
] as const;

const FORMAT_OPTIONS = [
  { value: 'bold', label: 'Bold', icon: 'B' },
  { value: 'italic', label: 'Italic', icon: 'I' },
  { value: 'underline', label: 'Underline', icon: 'U' },
] as const;

/**
 * `MagicButtonToggle` wraps Bits UI's `ToggleGroup.Root` and `ToggleGroup.Item` with
 * Material 3 segmented button styling powered by Tailwind CSS v4 semantic tokens.
 *
 * - **Selection Modes**: Exclusive `single` selection and additive `multiple` selection.
 * - **Appearances & Layout**: Rounded `standard` vs square `legacy` chrome, horizontal or `vertical` orientation, and optional checkmark indicator (`hideSelectionIndicator`).
 * - **Sizes & Intents**: `xs`..`xl` across all 7 semantic `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Segmented Buttons](https://m3.material.io/components/segmented-buttons/overview)
 *   - [Bits UI Toggle Group](https://bits-ui.com/docs/components/toggle-group)
 */
const meta: Meta<typeof MagicButtonToggle> = {
  title: 'Atoms/ButtonToggle',
  component: MagicButtonToggle,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicButtonToggle` delivers Material 3 single-select and multi-select segmented button groups on top of Bits UI `ToggleGroup` with keyboard roving tabindex, `$bindable()` values, and native hidden form input serialization.',
      },
    },
  },
  argTypes: {
    options: {
      control: 'object',
      description: 'Array of segmented toggle option descriptors (`value`, `label`, `icon`, `disabled`, `ariaLabel`).',
      table: { category: 'Content' },
    },
    value: {
      control: 'object',
      description: 'Selected option string (`single` mode) or string array (`multiple` mode); supports `bind:value`.',
      table: { category: 'State' },
    },
    selectionMode: {
      control: 'select',
      options: ['single', 'multiple'],
      description: 'Controls exclusive single-choice vs multi-choice toggle behavior.',
      table: { category: 'Behavior' },
    },
    appearance: {
      control: 'select',
      options: ['standard', 'legacy'],
      description: 'Rounded Material 3 `standard` container vs square-cornered `legacy` container.',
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
      description: 'Semantic Material 3 color intent applied to selected segments and focus rings.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset.',
      table: { category: 'Appearance' },
    },
    hideSelectionIndicator: {
      control: 'boolean',
      description: 'Hides the leading `✓` checkmark inside selected segments.',
      table: { category: 'Appearance' },
    },
    vertical: {
      control: 'boolean',
      description: 'Stacks toggle segments vertically with horizontal dividers.',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Prevents deselecting the last active segment so a selection is always maintained.',
      table: { category: 'Behavior' },
    },
    name: {
      control: 'text',
      description: 'Renders a synchronized `<input type="hidden">` for native HTML form submission.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all segments in the toggle group.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Retains keyboard focusability while marking segments `aria-disabled="true"` and blocking changes.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id` on the outer group wrapper.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-button-toggle` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label forwarded to `ToggleGroup.Root`.',
      table: { category: 'Accessibility' },
    },
    onchange: {
      action: 'onchange',
      description: 'Invoked with the next string, string array, or `undefined` when selection changes.',
      table: { category: 'Events' },
    },
  },
  args: {
    options: ALIGN_OPTIONS,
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
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls with automated segment click spy verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const centerBtn = canvas.getByTestId('magic-button-toggle-item-center');
    await expect(centerBtn).toBeEnabled();
    await userEvent.click(centerBtn);
    await expect(args.onchange).toHaveBeenCalledWith('center');
  },
};

/**
 * Side-by-side comparison of `single` vs `multiple` selection, `standard` vs `legacy` chrome, `vertical` stacking, and `hideSelectionIndicator`.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButtonToggle,
      layout: 'row',
      items: [
        {
          label: 'Single (Standard)',
          props: { testId: 'var-single', options: ALIGN_OPTIONS, value: 'left' },
        },
        {
          label: 'Multiple Selection',
          props: {
            testId: 'var-multiple',
            options: FORMAT_OPTIONS,
            selectionMode: 'multiple',
            value: ['bold', 'italic'],
            color: 'secondary',
          },
        },
        {
          label: 'Legacy Square',
          props: {
            testId: 'var-legacy',
            options: ALIGN_OPTIONS,
            appearance: 'legacy',
            value: 'center',
          },
        },
        {
          label: 'No Check Indicator',
          props: {
            testId: 'var-no-check',
            options: ALIGN_OPTIONS,
            hideSelectionIndicator: true,
            value: 'right',
          },
        },
        {
          label: 'Vertical Stack',
          props: {
            testId: 'var-vertical',
            options: ALIGN_OPTIONS,
            vertical: true,
            value: 'center',
            color: 'tertiary',
          },
        },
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
      component: MagicButtonToggle,
      layout: 'column',
      items: [
        { props: { testId: 'size-xs', options: ALIGN_OPTIONS, value: 'left', size: 'xs' } },
        { props: { testId: 'size-sm', options: ALIGN_OPTIONS, value: 'left', size: 'sm' } },
        { props: { testId: 'size-md', options: ALIGN_OPTIONS, value: 'left', size: 'md' } },
        { props: { testId: 'size-lg', options: ALIGN_OPTIONS, value: 'left', size: 'lg' } },
        { props: { testId: 'size-xl', options: ALIGN_OPTIONS, value: 'left', size: 'xl' } },
        { props: { testId: 'color-primary', options: ALIGN_OPTIONS, value: 'center', color: 'primary' } },
        { props: { testId: 'color-secondary', options: ALIGN_OPTIONS, value: 'center', color: 'secondary' } },
        { props: { testId: 'color-tertiary', options: ALIGN_OPTIONS, value: 'center', color: 'tertiary' } },
        { props: { testId: 'color-success', options: ALIGN_OPTIONS, value: 'center', color: 'success' } },
        { props: { testId: 'color-warning', options: ALIGN_OPTIONS, value: 'center', color: 'warning' } },
        { props: { testId: 'color-error', options: ALIGN_OPTIONS, value: 'center', color: 'error' } },
        { props: { testId: 'color-neutral', options: ALIGN_OPTIONS, value: 'center', color: 'neutral' } },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 demo exercising single-select alignment, multi-select text formatting, and required vertical views.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: ButtonToggleStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('align-toggle-item-center'));
    await expect(canvas.getByTestId('toggle-align-status')).toHaveTextContent(
      'Alignment: center',
    );
    await userEvent.click(canvas.getByTestId('format-toggle-item-italic'));
    await expect(canvas.getByTestId('toggle-format-status')).toHaveTextContent(
      'Formats: bold, italic',
    );
  },
};

/**
 * Showcases whole-group `disabled`, focusable `disabledInteractive`, and individual disabled options.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButtonToggle,
      layout: 'column',
      items: [
        {
          label: 'Entire Group Disabled',
          props: { testId: 'dis-all', options: ALIGN_OPTIONS, value: 'left', disabled: true },
        },
        {
          label: 'Disabled Interactive (Focusable Read-Only)',
          props: {
            testId: 'dis-interactive',
            options: ALIGN_OPTIONS,
            value: 'center',
            disabled: true,
            disabledInteractive: true,
          },
        },
        {
          label: 'Per-Option Disabled Segment',
          props: {
            testId: 'dis-item',
            value: 'day',
            options: [
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'quarter', label: 'Quarter (Pro)', disabled: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `required` selection locking, error color emphasis, empty options resilience, and long localized labels.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButtonToggle,
      layout: 'column',
      items: [
        {
          label: 'Required Destructive Severity Filter',
          props: {
            testId: 'edge-error',
            required: true,
            color: 'error',
            value: 'critical',
            options: [
              { value: 'critical', label: 'Critical', icon: '⚠' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
            ],
          },
        },
        {
          label: 'Long Localized Labels',
          props: {
            testId: 'edge-long',
            value: 'monthly',
            options: [
              { value: 'monthly', label: 'Monthly Consolidated Billing' },
              { value: 'annual', label: 'Annual Committed Subscription' },
            ],
          },
        },
        {
          label: 'Empty Options Array',
          props: {
            testId: 'edge-empty',
            options: [],
            ariaLabel: 'Empty toggle group',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises rich icon + label toolbars, multi-select formatting strips, and form-serialized hidden input groups.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButtonToggle,
      layout: 'column',
      items: [
        {
          label: 'Editor Formatting Toolbar (Multiple + Icons)',
          props: {
            testId: 'comp-format',
            selectionMode: 'multiple',
            name: 'editor-formats',
            value: ['bold', 'code'],
            color: 'primary',
            options: [
              { value: 'bold', label: 'Bold', icon: '𝐁' },
              { value: 'italic', label: 'Italic', icon: '𝐼' },
              { value: 'code', label: 'Code', icon: '⌘' },
              { value: 'link', label: 'Link', icon: '🔗' },
            ],
          },
        },
        {
          label: 'Density Switcher (Compact XS, No Checkmark)',
          props: {
            testId: 'comp-density',
            size: 'sm',
            hideSelectionIndicator: true,
            color: 'secondary',
            value: 'comfortable',
            options: [
              { value: 'compact', label: 'Compact', icon: '☰' },
              { value: 'comfortable', label: 'Comfortable', icon: '☷' },
              { value: 'spacious', label: 'Spacious', icon: '▤' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Verifies segmented button borders and active tonal surfaces under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicButtonToggle,
      layout: 'column',
      items: [
        { props: { testId: 'dark-primary', options: ALIGN_OPTIONS, value: 'left', color: 'primary' } },
        {
          props: {
            testId: 'dark-multiple',
            options: FORMAT_OPTIONS,
            selectionMode: 'multiple',
            value: ['bold', 'underline'],
            color: 'secondary',
          },
        },
        {
          props: {
            testId: 'dark-legacy',
            options: ALIGN_OPTIONS,
            appearance: 'legacy',
            value: 'right',
            color: 'error',
          },
        },
      ],
    },
  }),
};
