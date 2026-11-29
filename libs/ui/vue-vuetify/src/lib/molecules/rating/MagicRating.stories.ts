import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicRating from './MagicRating.vue';

/** Canonical 7-Category State Matrix stories for `MagicRating`. */
const meta = {
  title: 'Molecules/MagicRating',
  component: MagicRating,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicRating',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicRating')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicRating Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicRating Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicRating Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicRating Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
