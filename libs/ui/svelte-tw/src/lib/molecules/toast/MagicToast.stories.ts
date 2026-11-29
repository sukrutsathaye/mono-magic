import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicToast from './MagicToast.svelte';

const meta: Meta<typeof MagicToast> = {
  title: 'Molecules/Toast',
  component: MagicToast,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    severity: { control: 'select', options: ['info', 'success', 'warning', 'error'], table: { category: 'Appearance' } },
    position: { control: 'select', options: ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'], table: { category: 'Positioning' } },
    open: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    open: true,
    severity: 'success',
    title: 'Saved',
    message: 'Changes persisted to dev.',
    position: 'bottom-right',
    dismissible: true,
    actionLabel: 'Undo',
    onaction: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-toast-action'));
    await expect(args.onaction).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { severity: 'warning', position: 'top-right' },
};

export const SizesAndColors: Story = {
  args: { severity: 'info', position: 'top-center' },
};

export const InteractiveStates: Story = {
  args: { position: 'bottom-left' },
};

export const DisabledAndLoading: Story = {
  args: { dismissible: false, actionLabel: undefined },
};

export const ErrorAndEdgeCases: Story = {
  args: { severity: 'error', title: 'Sync Error', message: 'Network timeout.' },
};

export const CustomSlotsAndComposition: Story = {
  args: { title: undefined, message: 'Compact toast.' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
