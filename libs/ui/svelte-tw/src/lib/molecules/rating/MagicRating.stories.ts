import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicRating from './MagicRating.svelte';

const meta: Meta<typeof MagicRating> = {
  title: 'Molecules/Rating',
  component: MagicRating,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    color: { control: 'select', options: ['warning', 'primary', 'secondary', 'error'], table: { category: 'Color' } },
    readOnly: { control: 'boolean', table: { category: 'Behavior' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    defaultValue: 3,
    max: 5,
    showValue: true,
    reviewCount: 128,
    color: 'warning',
    size: 'md',
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-rating-star-5'));
    await expect(args.onchange).toHaveBeenCalledWith(5);
  },
};

export const Variants: Story = {
  args: { icon: '♥', emptyIcon: '♡', color: 'error' },
};

export const SizesAndColors: Story = {
  args: { size: 'xl', color: 'primary' },
};

export const InteractiveStates: Story = {
  args: { readOnly: true, defaultValue: 4 },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { defaultValue: 0, max: 10 },
};

export const CustomSlotsAndComposition: Story = {
  args: { showValue: false, reviewCount: undefined },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
