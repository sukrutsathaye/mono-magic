import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicAlert from './MagicAlert.svelte';

const meta: Meta<typeof MagicAlert> = {
  title: 'Molecules/Alert',
  component: MagicAlert,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    severity: { control: 'select', options: ['info', 'success', 'warning', 'error'], table: { category: 'Appearance' } },
    variant: { control: 'select', options: ['standard', 'filled', 'outlined'], table: { category: 'Appearance' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    dismissible: { control: 'boolean', table: { category: 'Behavior' } },
    hideIcon: { control: 'boolean', table: { category: 'Appearance' } },
  },
  args: {
    severity: 'info',
    variant: 'standard',
    title: 'Heads up',
    message: 'Your workspace is synchronized with origin/dev.',
    dismissible: true,
    actionLabel: 'Details',
    onaction: fn(),
    ondismiss: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-alert-action'));
    await expect(args.onaction).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { variant: 'filled', severity: 'success', title: 'Build Passed' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg', variant: 'outlined', severity: 'warning', title: 'Check Quota' },
};

export const InteractiveStates: Story = {
  args: { dismissible: true, actionLabel: 'Retry' },
};

export const DisabledAndLoading: Story = {
  args: { hideIcon: true, dismissible: false },
};

export const ErrorAndEdgeCases: Story = {
  args: { severity: 'error', variant: 'filled', title: 'Deployment Failed', message: 'Check CI logs.' },
};

export const CustomSlotsAndComposition: Story = {
  args: { title: undefined, message: 'Compact inline alert without title.' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
