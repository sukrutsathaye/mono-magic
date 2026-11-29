import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicRating from './MagicRating.svelte';

/**
 * `MagicRating` renders an accessible `role="radiogroup"` star/glyph rating selector with
 * Material 3 Tailwind CSS v4 semantic color tokens, configurable `max` count, fractional display
 * precision, custom filled/empty icons, numeric value readouts, and review count badges.
 *
 * - **Accessibility**: Uses `role="radiogroup"` with labeled `role="radio"` star buttons.
 * - **Customization**: Supports custom `icon` / `emptyIcon` glyphs, `xs`..`xl` sizes, and 7 `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Color Roles](https://m3.material.io/styles/color/roles)
 *   - [Svelte 5 `$bindable` Props](https://svelte.dev/docs/svelte/$bindable)
 */
const meta: Meta<typeof MagicRating> = {
  title: 'Molecules/Rating',
  component: MagicRating,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicRating` delivers an interactive or read-only star/glyph rating molecule with ARIA radio semantics, custom glyphs, formatted value display, and review count summaries.',
      },
    },
  },
  argTypes: {
    value: {
      control: 'number',
      description: 'Controlled numeric rating value (`$bindable`).',
      table: { category: 'State' },
    },
    defaultValue: {
      control: 'number',
      description: 'Initial numeric rating when uncontrolled.',
      table: { category: 'State' },
    },
    max: {
      control: 'number',
      description: 'Maximum number of rating stars/glyphs rendered.',
      table: { category: 'Behavior' },
    },
    precision: {
      control: 'select',
      options: [0.5, 1],
      description: 'Display formatting precision (`0.5` formats with one decimal place).',
      table: { category: 'Behavior' },
    },
    readOnly: {
      control: 'boolean',
      description: 'Locks user interaction without dimming opacity.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables rating selection and lowers visual opacity.',
      table: { category: 'State' },
    },
    showValue: {
      control: 'boolean',
      description: 'Renders the formatted numeric score next to the stars.',
      table: { category: 'Content' },
    },
    reviewCount: {
      control: 'number',
      description: 'Optional total review count displayed in parentheses.',
      table: { category: 'Content' },
    },
    icon: {
      control: 'text',
      description: 'Glyph rendered for filled rating positions.',
      table: { category: 'Content' },
    },
    emptyIcon: {
      control: 'text',
      description: 'Glyph rendered for unfilled rating positions.',
      table: { category: 'Content' },
    },
    label: {
      control: 'text',
      description: 'Fallback accessible group label when `ariaLabel` is omitted.',
      table: { category: 'Accessibility' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent applied to filled glyphs.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic glyph scale (`xs`..`xl`).',
      table: { category: 'Appearance' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the radiogroup root.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for the rating `radiogroup`.',
      table: { category: 'Accessibility' },
    },
    onchange: {
      action: 'onchange',
      description: 'Fired with the newly selected numeric score.',
      table: { category: 'Events' },
    },
  },
  args: {
    defaultValue: 3,
    max: 5,
    precision: 1,
    readOnly: false,
    disabled: false,
    showValue: true,
    reviewCount: 128,
    icon: '★',
    emptyIcon: '☆',
    label: 'Product Rating',
    color: 'warning',
    size: 'md',
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying star selection, live value readout, and `onchange` callback firing.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-rating-star-5'));
    await expect(args.onchange).toHaveBeenCalledWith(5);
    await expect(canvas.getByTestId('magic-rating-value')).toHaveTextContent('5');
  },
};

/**
 * Compares standard 5-star ratings, fractional decimal summaries, custom heart icons, and 10-point scales.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRating,
      layout: 'column',
      items: [
        {
          label: 'Standard 5-Star + Review Count',
          props: { testId: 'rt-var-stars', defaultValue: 4, showValue: true, reviewCount: 256 },
        },
        {
          label: 'Half-Point Display Precision (4.5)',
          props: { testId: 'rt-var-half', defaultValue: 4.5, precision: 0.5, readOnly: true, showValue: true, reviewCount: 89 },
        },
        {
          label: 'Custom Heart Glyphs',
          props: { testId: 'rt-var-hearts', defaultValue: 3, icon: '♥', emptyIcon: '♡', color: 'error', showValue: true },
        },
        {
          label: '10-Star Extended Scale',
          props: { testId: 'rt-var-ten', defaultValue: 8, max: 10, color: 'primary', showValue: true },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` tokens (`xs`..`xl`) and semantic `ColorIntent` palettes side-by-side.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRating,
      layout: 'column',
      items: [
        { label: 'XS — Warning', props: { testId: 'rt-sz-xs', defaultValue: 4, size: 'xs', color: 'warning' } },
        { label: 'SM — Primary', props: { testId: 'rt-sz-sm', defaultValue: 4, size: 'sm', color: 'primary' } },
        { label: 'MD — Secondary', props: { testId: 'rt-sz-md', defaultValue: 4, size: 'md', color: 'secondary' } },
        { label: 'LG — Tertiary', props: { testId: 'rt-sz-lg', defaultValue: 4, size: 'lg', color: 'tertiary' } },
        { label: 'XL — Success & Error', props: { testId: 'rt-sz-xl', defaultValue: 5, size: 'xl', color: 'success', showValue: true } },
      ],
    },
  }),
};

/**
 * Verifies consecutive star clicks update `aria-checked` and live score text deterministically.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-rating-interactive',
    defaultValue: 2,
    showValue: true,
    reviewCount: 42,
    onchange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const star4 = canvas.getByTestId('magic-rating-interactive-star-4');
    await userEvent.click(star4);
    await expect(star4).toHaveAttribute('aria-checked', 'true');
    await expect(canvas.getByTestId('magic-rating-interactive-value')).toHaveTextContent('4');
    await expect(args.onchange).toHaveBeenCalledWith(4);
  },
};

/**
 * Compares `readOnly` display ratings (full contrast, non-interactive) against `disabled` controls.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRating,
      layout: 'column',
      items: [
        {
          label: 'Read-Only Summary Badge',
          props: { testId: 'rt-ro', defaultValue: 4, readOnly: true, showValue: true, reviewCount: 1024 },
        },
        {
          label: 'Disabled Rating Input',
          props: { testId: 'rt-dis', defaultValue: 3, disabled: true, showValue: true, reviewCount: 19 },
        },
      ],
    },
  }),
};

/**
 * Exercises unrated zero scores (`0` with `0` reviews) and single-star / high-max boundary configurations.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRating,
      layout: 'column',
      items: [
        {
          label: 'Unrated (0 of 5, 0 Reviews)',
          props: { testId: 'rt-edge-zero', defaultValue: 0, showValue: true, reviewCount: 0 },
        },
        {
          label: 'Critical 1-Star Score (Error Intent)',
          props: { testId: 'rt-edge-low', defaultValue: 1, color: 'error', showValue: true, reviewCount: 3 },
        },
        {
          label: '10-Point Full Score',
          props: { testId: 'rt-edge-max', defaultValue: 10, max: 10, color: 'success', showValue: true },
        },
      ],
    },
  }),
};

/**
 * Showcases custom Unicode icon vocabularies (hearts, bolts, diamonds) with compact and verbose metadata.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRating,
      layout: 'row',
      items: [
        {
          label: 'Favorite Hearts',
          props: { testId: 'rt-comp-heart', defaultValue: 4, icon: '♥', emptyIcon: '♡', color: 'error', showValue: true },
        },
        {
          label: 'Energy Bolts',
          props: { testId: 'rt-comp-bolt', defaultValue: 5, icon: '⚡', emptyIcon: '·', color: 'warning' },
        },
        {
          label: 'Difficulty Diamonds',
          props: { testId: 'rt-comp-diamond', defaultValue: 3, icon: '◆', emptyIcon: '◇', color: 'tertiary', showValue: true, reviewCount: 64 },
        },
      ],
    },
  }),
};

/**
 * Verifies unfilled slate glyph contrast and filled semantic colors against dark surfaces.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicRating,
      layout: 'column',
      items: [
        { props: { testId: 'rt-dark-warn', defaultValue: 4, color: 'warning', showValue: true, reviewCount: 310 } },
        { props: { testId: 'rt-dark-err', defaultValue: 3, icon: '♥', emptyIcon: '♡', color: 'error', showValue: true } },
        { props: { testId: 'rt-dark-dis', defaultValue: 2, disabled: true, showValue: true } },
      ],
    },
  }),
};
