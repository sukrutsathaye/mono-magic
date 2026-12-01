import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicRadioButtonComponent } from './radio-button.component';

/**
 * `MagicRadioButtonComponent` wraps `mat-radio-group` and `mat-radio-button`
 * with Signal Forms (`FormValueControl`) and Reactive/Template Forms support.
 *
 * - **References**:
 *   - [Angular Material Radio Button](https://material.angular.dev/components/radio/overview)
 *   - [Material 3 Radio Button](https://m3.material.io/components/radio-button/overview)
 *   - [Angular Signal Forms](https://angular.dev/guide/forms/signals/custom-controls)
 */
const meta: Meta<MagicRadioButtonComponent> = {
  title: 'Atoms/RadioButton',
  component: MagicRadioButtonComponent,
  args: {
    ariaLabel: 'Select an option',
    options: [
      { value: 'starter', label: 'Starter' },
      { value: 'pro', label: 'Pro' },
      { value: 'enterprise', label: 'Enterprise (disabled)', disabled: true },
    ],
    value: 'starter',
    labelPosition: 'after',
    vertical: true,
    disabled: false,
    required: false,
    disableRipple: false,
    disabledInteractive: false,
    color: 'primary',
    size: 'md',
    changed: fn(),
  },
  argTypes: {
    options: { control: 'object', table: { category: 'Data' } },
    value: { control: 'text', table: { category: 'Value' } },
    vertical: { control: 'boolean', table: { category: 'Layout' } },
    labelPosition: {
      control: 'select',
      options: ['before', 'after'],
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
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    disabled: { control: 'boolean', table: { category: 'State' } },
    required: { control: 'boolean', table: { category: 'Validation' } },
    changed: { action: 'changed', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicRadioButtonComponent>;

/**
 * Default vertical radio group with an initially selected option and one disabled item.
 *
 * Inputs: `vertical=true`, `value="starter"`, `labelPosition="after"`, `options` (Starter, Pro, Enterprise disabled).
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const proRadio = canvas.getByRole('radio', { name: 'Pro' });
    await userEvent.click(proRadio);
    await expect(proRadio).toBeChecked();
    await expect(args.changed).toHaveBeenCalledWith('pro');
  },
};

/**
 * Radio options arranged horizontally in a single row.
 *
 * Inputs: `vertical=false`.
 */
export const Horizontal: Story = {
  args: { vertical: false },
};

/**
 * Radio group with option labels placed before the radio circles.
 *
 * Inputs: `labelPosition="before"`.
 */
export const LabelBefore: Story = {
  args: { labelPosition: 'before' },
};

/**
 * Entire radio group disabled so no option can be selected.
 *
 * Inputs: `disabled=true`.
 */
export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * Comparison of selected radio buttons across semantic palette colors.
 *
 * Inputs: `color="primary" | "secondary" | "tertiary" | "success" | "error"`, `value="a"`.
 */
export const Colors: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 24px; flex-wrap: wrap;">
        <magic-radio-button color="primary" value="a" [options]="[{ value: 'a', label: 'Primary' }]" />
        <magic-radio-button color="secondary" value="a" [options]="[{ value: 'a', label: 'Secondary' }]" />
        <magic-radio-button color="tertiary" value="a" [options]="[{ value: 'a', label: 'Tertiary' }]" />
        <magic-radio-button color="success" value="a" [options]="[{ value: 'a', label: 'Success' }]" />
        <magic-radio-button color="error" value="a" [options]="[{ value: 'a', label: 'Error' }]" />
      </div>
    `,
  }),
};

/**
 * Horizontal, vertical, and before-label radio group layout variants.
 */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <magic-radio-button [vertical]="false" value="a" ariaLabel="Horizontal" [options]="[{ value: 'a', label: 'Horizontal A' }, { value: 'b', label: 'Horizontal B' }]" />
        <magic-radio-button [vertical]="true" labelPosition="before" value="a" ariaLabel="Label before" [options]="[{ value: 'a', label: 'Before A' }, { value: 'b', label: 'Before B' }]" />
      </div>
    `,
  }),
};

/**
 * Combined atomic sizes (`xs`..`xl`) across semantic palette color intents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 16px; flex-wrap: wrap; align-items: center;">
        <magic-radio-button size="xs" color="primary" value="a" [options]="[{ value: 'a', label: 'XS Primary' }]" />
        <magic-radio-button size="sm" color="secondary" value="a" [options]="[{ value: 'a', label: 'SM Secondary' }]" />
        <magic-radio-button size="md" color="tertiary" value="a" [options]="[{ value: 'a', label: 'MD Tertiary' }]" />
        <magic-radio-button size="lg" color="success" value="a" [options]="[{ value: 'a', label: 'LG Success' }]" />
        <magic-radio-button size="xl" color="error" value="a" [options]="[{ value: 'a', label: 'XL Error' }]" />
      </div>
    `,
  }),
};

/**
 * Natively disabled and `disabledInteractive` radio group states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <magic-radio-button [disabled]="true" value="a" [options]="[{ value: 'a', label: 'Disabled A' }, { value: 'b', label: 'Disabled B' }]" />
        <magic-radio-button [disabled]="true" [disabledInteractive]="true" value="a" [options]="[{ value: 'a', label: 'Interactive A' }, { value: 'b', label: 'Interactive B' }]" />
      </div>
    `,
  }),
};

/**
 * Edge cases: required error intent and empty options array.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 320px;">
        <magic-radio-button [required]="true" color="error" [options]="[{ value: 'err', label: 'Required selection with error color intent' }, { value: 'alt', label: 'Alternative' }]" />
        <magic-radio-button [options]="[]" ariaLabel="Empty options" />
      </div>
    `,
  }),
};

/**
 * Composed radio group mixing enabled and individually disabled choices.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    color: 'tertiary',
    value: 'standard',
    ariaLabel: 'Shipping speed',
    options: [
      { value: 'standard', label: 'Standard (3-5 days — Free)' },
      { value: 'express', label: 'Express (1-2 days — $12)' },
      { value: 'overnight', label: 'Overnight (Unavailable)', disabled: true },
    ],
  },
};

/**
 * Dark theme contrast verification using `dark-theme` palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  parameters: { backgrounds: { default: 'dark' } },
  args: { value: 'pro' },
};

