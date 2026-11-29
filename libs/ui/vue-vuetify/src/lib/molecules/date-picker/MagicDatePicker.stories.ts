import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicDatePicker from './MagicDatePicker.vue';

/** Canonical 7-Category State Matrix stories for `MagicDatePicker`. */
const meta = {
  title: 'Molecules/MagicDatePicker',
  component: MagicDatePicker,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicDatePicker',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicDatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicDatePicker')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicDatePicker Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicDatePicker Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicDatePicker Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicDatePicker Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
