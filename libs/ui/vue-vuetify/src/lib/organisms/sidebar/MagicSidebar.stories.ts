import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicSidebar from './MagicSidebar.vue';

/** Canonical 7-Category State Matrix stories for `MagicSidebar`. */
const meta = {
  title: 'Organisms/MagicSidebar',
  component: MagicSidebar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicSidebar',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicSidebar')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicSidebar Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicSidebar Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicSidebar Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicSidebar Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
