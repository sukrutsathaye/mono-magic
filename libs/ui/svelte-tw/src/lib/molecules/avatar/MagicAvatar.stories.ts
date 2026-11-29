import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, within } from 'storybook/test';
import MagicAvatar from './MagicAvatar.svelte';

const meta: Meta<typeof MagicAvatar> = {
  title: 'Molecules/Avatar',
  component: MagicAvatar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    shape: { control: 'select', options: ['circle', 'rounded', 'square'], table: { category: 'Appearance' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'], table: { category: 'Color' } },
    status: { control: 'select', options: ['online', 'busy', 'offline'], table: { category: 'Status' } },
  },
  args: {
    name: 'Ada Lovelace',
    size: 'md',
    color: 'primary',
    shape: 'circle',
    status: 'online',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('magic-avatar-initials')).toHaveTextContent('AL');
  },
};

export const Variants: Story = {
  args: { shape: 'rounded', color: 'secondary' },
};

export const SizesAndColors: Story = {
  args: { size: 'xl', color: 'tertiary' },
};

export const InteractiveStates: Story = {
  args: { status: 'busy', name: 'Grace Hopper' },
};

export const DisabledAndLoading: Story = {
  args: { status: 'offline', color: 'neutral' },
};

export const ErrorAndEdgeCases: Story = {
  args: { name: undefined, initials: undefined, icon: '⚡' },
};

export const CustomSlotsAndComposition: Story = {
  args: { shape: 'square', initials: 'MM' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
