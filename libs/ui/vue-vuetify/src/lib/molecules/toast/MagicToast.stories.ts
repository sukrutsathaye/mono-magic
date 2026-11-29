import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicToast from './MagicToast.vue';

/** Canonical 7-Category State Matrix stories for `MagicToast`. */
const meta = {
  title: 'Molecules/MagicToast',
  component: MagicToast,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicToast',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicToast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicToast')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicToast Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicToast Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicToast Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicToast Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
