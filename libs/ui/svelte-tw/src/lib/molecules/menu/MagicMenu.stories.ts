import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicMenu from './MagicMenu.svelte';

const ITEMS = [
  { id: 'view', label: 'View Details', icon: '👁️' },
  { id: 'duplicate', label: 'Duplicate', icon: '📄' },
  { id: 'archive', label: 'Archive', icon: '📦', disabled: true },
];

const meta: Meta<typeof MagicMenu> = {
  title: 'Molecules/Menu',
  component: MagicMenu,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    triggerType: { control: 'select', options: ['button', 'icon'], table: { category: 'Trigger' } },
    xPosition: { control: 'select', options: ['before', 'after'], table: { category: 'Positioning' } },
    yPosition: { control: 'select', options: ['above', 'below'], table: { category: 'Positioning' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    items: ITEMS,
    triggerLabel: 'Options',
    triggerType: 'button',
    color: 'primary',
    size: 'md',
    onitemclick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-menu-trigger'));
    await userEvent.click(canvas.getByTestId('magic-menu-item-0'));
    await expect(args.onitemclick).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { triggerType: 'icon', triggerIcon: '⋮' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg', color: 'secondary' },
};

export const InteractiveStates: Story = {
  args: { open: true, hasBackdrop: false },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { xPosition: 'before', yPosition: 'above' },
};

export const CustomSlotsAndComposition: Story = {
  args: { triggerLabel: 'Workspace Menu', overlapTrigger: true },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
