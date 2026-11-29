import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicDialog from './MagicDialog.vue';

/** Canonical 7-Category State Matrix stories for `MagicDialog`. */
const meta = {
  title: 'Molecules/MagicDialog',
  component: MagicDialog,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicDialog',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicDialog')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicDialog Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicDialog Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicDialog Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicDialog Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
