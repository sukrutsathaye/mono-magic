import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicSlider from './MagicSlider.svelte';
import SliderStoryDemo from './SliderStoryDemo.svelte';

/**
 * `MagicSlider` implements Material 3 continuous, discrete, tick-marked, and dual-thumb
 * `range` sliders on top of accessible native `<input type="range">` primitives and
 * Tailwind CSS v4 semantic tokens.
 *
 * - **Modes**: Single-thumb (`range: false`) and dual-thumb interval (`range: true`) with cross-over clamping (`startValue <= endValue`).
 * - **Visual Indicators**: Discrete value badges (`discrete: true`), custom `displayWith` formatters, and stepped `showTickMarks`.
 * - **Sizes & Intents**: `xs`..`xl` track heights across all 7 semantic `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Sliders](https://m3.material.io/components/sliders/overview)
 *   - [Svelte 5 `$bindable` Props](https://svelte.dev/docs/svelte/$bindable)
 */
const meta: Meta<typeof MagicSlider> = {
  title: 'Atoms/Slider',
  component: MagicSlider,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicSlider` provides single-value and dual-thumb `range` sliders with discrete readout badges, capped step tick marks, custom `displayWith` formatting, and `$bindable()` numeric state.',
      },
    },
  },
  argTypes: {
    value: {
      control: 'number',
      description: 'Controlled or `$bindable()` numeric value in single-thumb mode.',
      table: { category: 'State' },
    },
    startValue: {
      control: 'number',
      description: 'Controlled or `$bindable()` lower-bound value when `range` is `true`.',
      table: { category: 'State' },
    },
    endValue: {
      control: 'number',
      description: 'Controlled or `$bindable()` upper-bound value when `range` is `true`.',
      table: { category: 'State' },
    },
    min: {
      control: 'number',
      description: 'Minimum selectable boundary value.',
      table: { category: 'Behavior' },
    },
    max: {
      control: 'number',
      description: 'Maximum selectable boundary value.',
      table: { category: 'Behavior' },
    },
    step: {
      control: 'number',
      description: 'Granularity increment between selectable values and tick marks.',
      table: { category: 'Behavior' },
    },
    range: {
      control: 'boolean',
      description: 'Switches from a single thumb to dual `startValue` / `endValue` range thumbs.',
      table: { category: 'Behavior' },
    },
    discrete: {
      control: 'boolean',
      description: 'Displays formatted numeric readout badge(s) above the slider track.',
      table: { category: 'Appearance' },
    },
    showTickMarks: {
      control: 'boolean',
      description: 'Renders evenly spaced step tick dots along the slider track.',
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
      description: 'Semantic Material 3 color intent applied to active fill, thumb accent, and value badges.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset scaling slider track thickness.',
      table: { category: 'Appearance' },
    },
    displayWith: {
      control: false,
      description: 'Optional `(value: number) => string` formatter for discrete readout badges.',
      table: { category: 'Content' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses ripple/press feedback metadata (`data-disable-ripple`).',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables thumb dragging and lowers track opacity.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the outer slider container.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-slider` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible `aria-label` forwarded to native `role="slider"` input(s).',
      table: { category: 'Accessibility' },
    },
    onchange: {
      action: 'onchange',
      description: 'Invoked with the clamped numeric `value` in single-thumb mode.',
      table: { category: 'Events' },
    },
    onrangechange: {
      action: 'onrangechange',
      description: 'Invoked with `{ startValue, endValue }` when either range thumb moves.',
      table: { category: 'Events' },
    },
  },
  args: {
    min: 0,
    max: 100,
    step: 5,
    value: 50,
    startValue: 25,
    endValue: 75,
    color: 'primary',
    size: 'md',
    discrete: true,
    showTickMarks: false,
    range: false,
    disableRipple: false,
    disabled: false,
    onchange: fn(),
    onrangechange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls verifying `role="slider"` input events and `onchange` spy.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', {
      name: 'Slider',
    }) as HTMLInputElement;
    await expect(slider).toBeEnabled();
    await expect(slider).toHaveValue('50');
    slider.value = '75';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    await expect(args.onchange).toHaveBeenCalledWith(75);
  },
};

/**
 * Side-by-side comparison of continuous, discrete, tick-marked, and dual-thumb `range` sliders.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlider,
      layout: 'grid',
      items: [
        {
          label: 'Continuous Single Thumb',
          props: { testId: 'sl-cont', value: 40, discrete: false },
        },
        {
          label: 'Discrete Value Badge',
          props: { testId: 'sl-disc', value: 65, discrete: true, color: 'secondary' },
        },
        {
          label: 'Stepped With Tick Marks',
          props: { testId: 'sl-ticks', value: 60, step: 10, discrete: true, showTickMarks: true, color: 'tertiary' },
        },
        {
          label: 'Dual-Thumb Range With Ticks',
          props: {
            testId: 'sl-range',
            range: true,
            startValue: 20,
            endValue: 80,
            step: 10,
            discrete: true,
            showTickMarks: true,
            color: 'primary',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` track presets (`xs`..`xl`) alongside all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlider,
      layout: 'grid',
      items: [
        { label: 'Track XS', props: { testId: 'sl-xs', size: 'xs', value: 55 } },
        { label: 'Track SM', props: { testId: 'sl-sm', size: 'sm', value: 55 } },
        { label: 'Track MD', props: { testId: 'sl-md', size: 'md', value: 55 } },
        { label: 'Track LG', props: { testId: 'sl-lg', size: 'lg', value: 55 } },
        { label: 'Track XL', props: { testId: 'sl-xl', size: 'xl', value: 55 } },
        { label: 'Primary', props: { testId: 'sl-pri', value: 70, discrete: true, color: 'primary' } },
        { label: 'Secondary', props: { testId: 'sl-sec', value: 70, discrete: true, color: 'secondary' } },
        { label: 'Tertiary', props: { testId: 'sl-ter', value: 70, discrete: true, color: 'tertiary' } },
        { label: 'Success', props: { testId: 'sl-suc', value: 70, discrete: true, color: 'success' } },
        { label: 'Warning', props: { testId: 'sl-warn', value: 70, discrete: true, color: 'warning' } },
        { label: 'Error', props: { testId: 'sl-err', value: 70, discrete: true, color: 'error' } },
        { label: 'Neutral', props: { testId: 'sl-neu', value: 70, discrete: true, color: 'neutral' } },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 volume and dual-thumb price range filter demo with automated assertions.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: SliderStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('slider-volume-status')).toHaveTextContent(
      'Volume: 65%',
    );
    await expect(canvas.getByTestId('slider-price-status')).toHaveTextContent(
      'Price Range: $25 – $75',
    );
    const sliders = canvas.getAllByRole('slider');
    await expect(sliders.length).toBeGreaterThanOrEqual(2);
  },
};

/**
 * Showcases `disabled` single continuous, discrete, and dual-thumb `range` sliders.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlider,
      layout: 'grid',
      items: [
        {
          label: 'Disabled Single Discrete',
          props: { testId: 'sl-dis-single', value: 45, discrete: true, disabled: true },
        },
        {
          label: 'Disabled Dual-Thumb Range',
          props: {
            testId: 'sl-dis-range',
            range: true,
            startValue: 30,
            endValue: 70,
            discrete: true,
            showTickMarks: true,
            step: 10,
            disabled: true,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `min`/`max` boundary values, out-of-bounds clamping, inverted range normalization, and dense tick capping.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlider,
      layout: 'grid',
      items: [
        {
          label: 'Alert Threshold (Error 95%)',
          props: { testId: 'sl-edge-err', value: 95, discrete: true, color: 'error', ariaLabel: 'CPU alert threshold' },
        },
        {
          label: 'Minimum Boundary (0) & Overflow Clamped (150 → 100)',
          props: { testId: 'sl-edge-clamp', value: 150, min: 0, max: 100, discrete: true, color: 'warning' },
        },
        {
          label: 'Inverted Bounds Safely Normalized (80..20 → 20..80)',
          props: { testId: 'sl-edge-inv', range: true, startValue: 80, endValue: 20, discrete: true, color: 'secondary' },
        },
        {
          label: 'Fine Step Tick Capping (step=1 capped to 20 ticks)',
          props: { testId: 'sl-edge-ticks', value: 50, step: 1, showTickMarks: true, color: 'neutral' },
        },
      ],
    },
  }),
};

/**
 * Exercises custom `displayWith` unit formatters (`%`, `$k`, `°C`) across single and interval range sliders.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlider,
      layout: 'grid',
      items: [
        {
          label: 'Percentage Formatter (`displayWith`)',
          props: {
            testId: 'sl-comp-pct',
            value: 80,
            step: 5,
            discrete: true,
            color: 'success',
            displayWith: (v: number) => `${v}%`,
          },
        },
        {
          label: 'Budget Interval (`$k` Range Formatter)',
          props: {
            testId: 'sl-comp-budget',
            range: true,
            min: 10,
            max: 200,
            step: 10,
            startValue: 40,
            endValue: 150,
            discrete: true,
            showTickMarks: true,
            color: 'primary',
            displayWith: (v: number) => `$${v}k`,
          },
        },
        {
          label: 'Thermostat Setpoint (`°C` Formatter)',
          props: {
            testId: 'sl-comp-temp',
            min: 16,
            max: 30,
            step: 1,
            value: 22,
            discrete: true,
            color: 'tertiary',
            displayWith: (v: number) => `${v}°C`,
          },
        },
      ],
    },
  }),
};

/**
 * Verifies slider track background, active fill, and discrete badge legibility under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSlider,
      layout: 'grid',
      items: [
        { label: 'Primary Discrete', props: { testId: 'dark-sl-pri', value: 65, discrete: true, color: 'primary' } },
        {
          label: 'Secondary Range + Ticks',
          props: {
            testId: 'dark-sl-range',
            range: true,
            startValue: 25,
            endValue: 75,
            step: 10,
            discrete: true,
            showTickMarks: true,
            color: 'secondary',
          },
        },
        { label: 'Error Threshold', props: { testId: 'dark-sl-err', value: 90, discrete: true, color: 'error' } },
      ],
    },
  }),
};
