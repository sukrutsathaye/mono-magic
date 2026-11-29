import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicListItem from './MagicListItem.vue';

/** Canonical 7-Category State Matrix stories for `MagicListItem`. */
const meta = {
  title: 'Molecules/MagicListItem',
  component: MagicListItem,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicListItem',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicListItem')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicListItem Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicListItem Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicListItem Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicListItem Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
