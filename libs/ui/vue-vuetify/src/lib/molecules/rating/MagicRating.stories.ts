import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicRating from './MagicRating.vue';

const meta: Meta<typeof MagicRating> = {
  title: 'Molecules/Rating',
  component: MagicRating,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    precision: { control: 'select', options: [0.5, 1] },
    color: { control: 'select', options: ['primary', 'secondary', 'warning', 'error'] },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Rating',
    value: 4.5,
    max: 5,
    precision: 0.5,
    showValue: true,
    reviewCount: 42,
    color: 'warning',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('4.5')).toBeTruthy();
  },
};

export const Variants: Story = {
  args: { precision: 1, value: 4, showValue: false },
};

export const SizesAndColors: Story = {
  args: { color: 'primary', size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { readOnly: false },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { value: 0, reviewCount: 0 },
};

export const CustomSlotsAndComposition: Story = {
  args: { readOnly: true, reviewCount: 1280 },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
