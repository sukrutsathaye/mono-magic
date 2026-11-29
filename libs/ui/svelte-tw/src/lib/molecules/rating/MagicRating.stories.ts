import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, within } from 'storybook/test';
import MagicRating from './MagicRating.svelte';

/** Canonical 7-Category State Matrix stories for `MagicRating`. */
const meta = {
  title: 'Molecules/MagicRating',
  component: MagicRating,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    variant: { control: 'select', options: ['filled', 'tonal', 'outlined', 'elevated', 'text'], table: { category: 'Appearance' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Appearance' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    disabledInteractive: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicRating',
    variant: 'filled',
    size: 'md',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicRating')).toBeTruthy();
  },
};

export const Variants: Story = { args: { variant: 'outlined' } };
export const SizesAndColors: Story = { args: { size: 'lg', variant: 'tonal' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'Edge case overflow label' } };
export const CustomSlotsAndComposition: Story = { args: { variant: 'elevated' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
