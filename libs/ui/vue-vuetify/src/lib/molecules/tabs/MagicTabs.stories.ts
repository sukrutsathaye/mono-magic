import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicTabs from './MagicTabs.vue';

/** Canonical 7-Category State Matrix stories for `MagicTabs`. */
const meta = {
  title: 'Molecules/MagicTabs',
  component: MagicTabs,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicTabs',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicTabs')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicTabs Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicTabs Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicTabs Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicTabs Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
