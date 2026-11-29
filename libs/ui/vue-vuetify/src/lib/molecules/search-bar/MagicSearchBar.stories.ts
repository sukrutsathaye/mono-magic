import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicSearchBar from './MagicSearchBar.vue';

/** Canonical 7-Category State Matrix stories for `MagicSearchBar`. */
const meta = {
  title: 'Molecules/MagicSearchBar',
  component: MagicSearchBar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicSearchBar',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicSearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicSearchBar')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicSearchBar Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicSearchBar Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicSearchBar Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicSearchBar Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
