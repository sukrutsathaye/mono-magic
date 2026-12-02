import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, within } from 'storybook/test';
import { MagicSliderComponent } from './slider.component';

/**
 * `MagicSliderComponent` wraps `mat-slider` for single-value and range
 * selection, with Signal Forms (`FormValueControl`) and Reactive/Template Forms.
 *
 * - **References**:
 *   - [Angular Material Slider](https://material.angular.dev/components/slider/overview)
 *   - [Material 3 Sliders](https://m3.material.io/components/sliders/overview)
 *   - [Angular Signal Forms](https://angular.dev/guide/forms/signals/custom-controls)
 */
const meta: Meta<MagicSliderComponent> = {
  title: 'Atoms/Slider',
  component: MagicSliderComponent,
  args: {
    ariaLabel: 'Volume',
    min: 0,
    max: 100,
    step: 1,
    value: 40,
    range: false,
    startValue: 20,
    endValue: 80,
    discrete: false,
    showTickMarks: false,
    disabled: false,
    disableRipple: false,
    color: 'primary',
    size: 'md',
    changed: fn(),
    rangeChanged: fn(),
  },
  argTypes: {
    min: { control: 'number', table: { category: 'Range' } },
    max: { control: 'number', table: { category: 'Range' } },
    step: { control: 'number', table: { category: 'Range' } },
    value: { control: 'number', table: { category: 'Value' } },
    range: { control: 'boolean', table: { category: 'Mode' } },
    startValue: { control: 'number', table: { category: 'Value' } },
    endValue: { control: 'number', table: { category: 'Value' } },
    discrete: { control: 'boolean', table: { category: 'Appearance' } },
    showTickMarks: { control: 'boolean', table: { category: 'Appearance' } },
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
    changed: { action: 'changed', table: { category: 'Events' } },
    rangeChanged: { action: 'rangeChanged', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicSliderComponent>;

/**
 * Default continuous single-thumb slider initialized to `40`.
 *
 * Inputs: `min=0`, `max=100`, `step=1`, `value=40`, `range=false`, `discrete=false`, `ariaLabel="Volume"`.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider');
    await expect(slider).toHaveValue('40');
  },
};

/**
 * Discrete stepped slider showing value indicator bubbles and track tick marks.
 *
 * Inputs: `min=0`, `max=100`, `step=10`, `value=50`, `discrete=true`, `showTickMarks=true`.
 */
export const DiscreteWithTicks: Story = {
  args: { min: 0, max: 100, step: 10, value: 50, discrete: true, showTickMarks: true },
};

/**
 * Dual-thumb range slider selecting start and end bounds.
 *
 * Inputs: `range=true`, `startValue=25`, `endValue=75`, `discrete=true`.
 */
export const Range: Story = {
  args: { range: true, startValue: 25, endValue: 75, discrete: true },
};

/**
 * Disabled slider preventing thumb interaction.
 *
 * Inputs: `disabled=true`, `value=60`.
 */
export const Disabled: Story = {
  args: { disabled: true, value: 60 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('slider')).toBeDisabled();
  },
};

/**
 * Comparison of sliders across semantic palette colors.
 *
 * Inputs: `value=50`, `color="primary" | "secondary" | "tertiary" | "success" | "warning" | "error"`.
 */
export const Colors: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px;">
        <magic-slider color="primary" [value]="50" ariaLabel="Primary" />
        <magic-slider color="secondary" [value]="50" ariaLabel="Secondary" />
        <magic-slider color="tertiary" [value]="50" ariaLabel="Tertiary" />
        <magic-slider color="success" [value]="50" ariaLabel="Success" />
        <magic-slider color="warning" [value]="50" ariaLabel="Warning" />
        <magic-slider color="error" [value]="50" ariaLabel="Error" />
      </div>
    `,
  }),
};

/**
 * Continuous, discrete with ticks, and dual-thumb range slider variants.
 */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px;">
        <magic-slider [value]="35" ariaLabel="Continuous" />
        <magic-slider [step]="10" [value]="50" [discrete]="true" [showTickMarks]="true" ariaLabel="Discrete" />
        <magic-slider [range]="true" [startValue]="20" [endValue]="75" [discrete]="true" ariaLabel="Range" />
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
      <div style="display: grid; gap: 12px; max-width: 360px;">
        <magic-slider size="xs" color="primary" [value]="30" ariaLabel="XS Primary" />
        <magic-slider size="sm" color="secondary" [value]="45" ariaLabel="SM Secondary" />
        <magic-slider size="md" color="tertiary" [value]="60" ariaLabel="MD Tertiary" />
        <magic-slider size="lg" color="success" [value]="75" ariaLabel="LG Success" />
        <magic-slider size="xl" color="error" [value]="90" ariaLabel="XL Error" />
      </div>
    `,
  }),
};

/**
 * Disabled single-thumb and range slider states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px;">
        <magic-slider [disabled]="true" [value]="55" ariaLabel="Disabled single" />
        <magic-slider [disabled]="true" [range]="true" [startValue]="25" [endValue]="70" ariaLabel="Disabled range" />
      </div>
    `,
  }),
};

/**
 * Boundary values (`min`, `max`), negative range, and error intent slider.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px;">
        <magic-slider [min]="0" [max]="100" [value]="0" ariaLabel="Minimum" />
        <magic-slider [min]="0" [max]="100" [value]="100" ariaLabel="Maximum" />
        <magic-slider [min]="-50" [max]="50" [value]="-25" color="error" ariaLabel="Negative error" />
      </div>
    `,
  }),
};

/**
 * Slider composed with labeled readout header and custom `displayWith` formatter.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    props: {
      formatTemp: (v: number) => `${v}°C`,
    },
    template: `
      <div style="display: grid; gap: 8px; max-width: 360px;">
        <strong style="font-size: 14px;">Target Temperature (°C)</strong>
        <magic-slider [min]="10" [max]="35" [step]="1" [value]="22" [discrete]="true" [showTickMarks]="true" [displayWith]="formatTemp" color="tertiary" ariaLabel="Target temperature" />
      </div>
    `,
  }),
};

/**
 * Dark theme contrast verification using `dark-theme` palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  parameters: { backgrounds: { default: 'dark' } },
  args: { value: 60, discrete: true },
};

