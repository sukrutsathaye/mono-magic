import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicCard from './MagicCard.vue';

/** Canonical 7-Category State Matrix stories for `MagicCard`. */
const meta = {
  title: 'Molecules/MagicCard',
  component: MagicCard,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicCard',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicCard')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicCard Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicCard Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicCard Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicCard Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
