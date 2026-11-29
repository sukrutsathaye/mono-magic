import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicProgressIndicator from './MagicProgressIndicator.svelte';
import ProgressIndicatorStoryDemo from './ProgressIndicatorStoryDemo.svelte';

/**
 * `MagicProgressIndicator` unifies Material 3 linear progress bars (backed by Bits UI
 * `Progress.Root`) and circular SVG spinners under a single polymorphic contract styled
 * with Tailwind CSS v4 semantic tokens.
 *
 * - **Types & Modes**: Linear `bar` and circular `spinner` across `determinate`, `indeterminate`, `buffer`, and `query` modes.
 * - **Custom Geometry**: Configurable `diameter` and `strokeWidth` overrides for spinners alongside `xs`..`xl` atomic presets.
 * - **Sizes & Intents**: `xs`..`xl` across all 7 semantic `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Progress Indicators](https://m3.material.io/components/progress-indicators/overview)
 *   - [Bits UI Progress](https://bits-ui.com/docs/components/progress)
 */
const meta: Meta<typeof MagicProgressIndicator> = {
  title: 'Atoms/ProgressIndicator',
  component: MagicProgressIndicator,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicProgressIndicator` switches between Bits UI `Progress.Root` linear tracks (including dual-layer `buffer` progress) and precision SVG circular `role="progressbar"` spinners.',
      },
    },
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['bar', 'spinner'],
      description: 'Selects between a full-width linear `bar` and a circular SVG `spinner`.',
      table: { category: 'Appearance' },
    },
    mode: {
      control: 'select',
      options: ['determinate', 'indeterminate', 'buffer', 'query'],
      description: 'Determinate percentage fill, looping indeterminate/query animation, or buffered stream mode.',
      table: { category: 'Behavior' },
    },
    value: {
      control: { type: 'range', min: 0, max: 100 },
      description: 'Primary completion percentage clamped to `[0, 100]`.',
      table: { category: 'State' },
    },
    bufferValue: {
      control: { type: 'range', min: 0, max: 100 },
      description: 'Secondary read-ahead buffer percentage in `mode="buffer"`.',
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
      description: 'Semantic Material 3 color intent applied to active fill and track.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset scaling bar height or spinner diameter.',
      table: { category: 'Appearance' },
    },
    diameter: {
      control: 'number',
      description: 'Explicit pixel diameter override when `type="spinner"`.',
      table: { category: 'Layout' },
    },
    strokeWidth: {
      control: 'number',
      description: 'Explicit SVG circle stroke width override when `type="spinner"`.',
      table: { category: 'Layout' },
    },
    disabled: {
      control: 'boolean',
      description: 'Lowers indicator opacity to represent a paused or disabled operation.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` forwarded to the `progressbar` element.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-progress-indicator` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible `aria-label` announced by assistive technology.',
      table: { category: 'Accessibility' },
    },
  },
  args: {
    type: 'bar',
    mode: 'determinate',
    value: 60,
    bufferValue: 80,
    color: 'primary',
    size: 'md',
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls verifying accessible `role="progressbar"` attributes.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole('progressbar');
    await expect(bar).toBeInTheDocument();
    await expect(bar).toHaveAttribute('aria-valuenow', '60');
  },
};

/**
 * Side-by-side comparison of linear `bar` (`determinate`, `buffer`, `indeterminate`, `query`) and circular `spinner` modes.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicProgressIndicator,
      layout: 'grid',
      items: [
        {
          label: 'Bar — Determinate (65%)',
          props: { testId: 'prog-bar-det', type: 'bar', mode: 'determinate', value: 65 },
        },
        {
          label: 'Bar — Buffer (45% / 80%)',
          props: { testId: 'prog-bar-buf', type: 'bar', mode: 'buffer', value: 45, bufferValue: 80, color: 'secondary' },
        },
        {
          label: 'Bar — Indeterminate',
          props: { testId: 'prog-bar-ind', type: 'bar', mode: 'indeterminate', color: 'tertiary' },
        },
        {
          label: 'Bar — Query',
          props: { testId: 'prog-bar-query', type: 'bar', mode: 'query', color: 'warning' },
        },
        {
          label: 'Spinner — Determinate (75%)',
          props: { testId: 'prog-spin-det', type: 'spinner', mode: 'determinate', value: 75, color: 'success' },
        },
        {
          label: 'Spinner — Indeterminate',
          props: { testId: 'prog-spin-ind', type: 'spinner', mode: 'indeterminate', color: 'primary' },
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
      component: MagicProgressIndicator,
      layout: 'grid',
      items: [
        { label: 'Bar XS', props: { testId: 'prog-xs', size: 'xs', value: 55 } },
        { label: 'Bar SM', props: { testId: 'prog-sm', size: 'sm', value: 55 } },
        { label: 'Bar MD', props: { testId: 'prog-md', size: 'md', value: 55 } },
        { label: 'Bar LG', props: { testId: 'prog-lg', size: 'lg', value: 55 } },
        { label: 'Bar XL', props: { testId: 'prog-xl', size: 'xl', value: 55 } },
        { label: 'Spinner XL Primary', props: { testId: 'prog-spin-xl', type: 'spinner', size: 'xl', value: 70, color: 'primary' } },
        { label: 'Secondary', props: { testId: 'prog-c-sec', value: 70, color: 'secondary' } },
        { label: 'Tertiary', props: { testId: 'prog-c-ter', value: 70, color: 'tertiary' } },
        { label: 'Success', props: { testId: 'prog-c-suc', value: 70, color: 'success' } },
        { label: 'Warning', props: { testId: 'prog-c-warn', value: 70, color: 'warning' } },
        { label: 'Error', props: { testId: 'prog-c-err', value: 70, color: 'error' } },
        { label: 'Neutral', props: { testId: 'prog-c-neu', value: 70, color: 'neutral' } },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 progress stepper controlling synchronized linear and circular indicators.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: ProgressIndicatorStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '+15%' }));
    await expect(canvas.getByTestId('progress-demo-status')).toHaveTextContent(
      'Progress: 50%',
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(canvas.getByTestId('progress-demo-status')).toHaveTextContent(
      'Progress: 0%',
    );
  },
};

/**
 * Showcases paused `disabled` bars/spinners alongside active `indeterminate` loading indicators.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicProgressIndicator,
      layout: 'grid',
      items: [
        {
          label: 'Paused Bar (Disabled)',
          props: { testId: 'prog-dis-bar', type: 'bar', value: 40, disabled: true },
        },
        {
          label: 'Paused Spinner (Disabled)',
          props: { testId: 'prog-dis-spin', type: 'spinner', value: 40, disabled: true },
        },
        {
          label: 'Active Indeterminate Stream',
          props: { testId: 'prog-load-bar', type: 'bar', mode: 'indeterminate', color: 'primary' },
        },
        {
          label: 'Active Indeterminate Spinner',
          props: { testId: 'prog-load-spin', type: 'spinner', mode: 'indeterminate', color: 'tertiary' },
        },
      ],
    },
  }),
};

/**
 * Exercises `0%` empty, `100%` complete, out-of-range clamping (`-25` / `140`), and storage-quota `error` bars.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicProgressIndicator,
      layout: 'grid',
      items: [
        {
          label: 'Quota Exceeded (Error 96%)',
          props: { testId: 'prog-edge-err', value: 96, color: 'error', size: 'lg', ariaLabel: 'Storage quota critical' },
        },
        {
          label: 'Zero Minimum & Negative Clamp (-25 → 0%)',
          props: { testId: 'prog-edge-min', value: -25, color: 'neutral' },
        },
        {
          label: 'Completed & Overflow Clamp (140 → 100%)',
          props: { testId: 'prog-edge-max', value: 140, color: 'success' },
        },
        {
          label: 'Buffer Lower Than Value Clamped Safely',
          props: { testId: 'prog-edge-buf', mode: 'buffer', value: 70, bufferValue: 30, color: 'warning' },
        },
      ],
    },
  }),
};

/**
 * Exercises custom SVG `diameter` and `strokeWidth` geometry alongside buffered media playback tracks.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicProgressIndicator,
      layout: 'grid',
      items: [
        {
          label: 'Compact Inline Spinner (24px / 2px stroke)',
          props: { testId: 'prog-comp-compact', type: 'spinner', value: 65, diameter: 24, strokeWidth: 2, color: 'primary' },
        },
        {
          label: 'Hero KPI Ring (72px / 8px stroke)',
          props: { testId: 'prog-comp-hero', type: 'spinner', value: 88, diameter: 72, strokeWidth: 8, color: 'success' },
        },
        {
          label: 'Media Playback Buffer Track',
          props: { testId: 'prog-comp-media', type: 'bar', mode: 'buffer', value: 35, bufferValue: 78, size: 'lg', color: 'secondary' },
        },
      ],
    },
  }),
};

/**
 * Verifies soft track contrast and active stroke/fill luminance under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicProgressIndicator,
      layout: 'grid',
      items: [
        { label: 'Primary Bar', props: { testId: 'dark-prog-pri', value: 65, color: 'primary' } },
        { label: 'Buffered Secondary', props: { testId: 'dark-prog-buf', mode: 'buffer', value: 45, bufferValue: 80, color: 'secondary' } },
        { label: 'Success Spinner', props: { testId: 'dark-prog-suc', type: 'spinner', value: 85, color: 'success' } },
        { label: 'Error Alert Bar', props: { testId: 'dark-prog-err', value: 92, color: 'error' } },
      ],
    },
  }),
};
