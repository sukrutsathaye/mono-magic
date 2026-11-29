import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicDataTable from './MagicDataTable.vue';

/** Canonical 7-Category State Matrix stories for `MagicDataTable`. */
const meta = {
  title: 'Organisms/MagicDataTable',
  component: MagicDataTable,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicDataTable',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicDataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicDataTable')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicDataTable Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicDataTable Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicDataTable Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicDataTable Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
