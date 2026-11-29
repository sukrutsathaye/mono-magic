import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicPagination from './MagicPagination.vue';

/** Canonical 7-Category State Matrix stories for `MagicPagination`. */
const meta = {
  title: 'Molecules/MagicPagination',
  component: MagicPagination,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicPagination',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicPagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicPagination')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicPagination Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicPagination Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicPagination Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicPagination Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
