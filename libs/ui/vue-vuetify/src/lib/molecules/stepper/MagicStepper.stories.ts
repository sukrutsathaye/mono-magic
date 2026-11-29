import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicStepper from './MagicStepper.vue';

/** Canonical 7-Category State Matrix stories for `MagicStepper`. */
const meta = {
  title: 'Molecules/MagicStepper',
  component: MagicStepper,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicStepper',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicStepper')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicStepper Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicStepper Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicStepper Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicStepper Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
