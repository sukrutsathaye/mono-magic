import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicDialog from './MagicDialog.svelte';

const meta: Meta<typeof MagicDialog> = {
  title: 'Molecules/Dialog',
  component: MagicDialog,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg', 'fullscreen'], table: { category: 'Sizing' } },
    open: { control: 'boolean', table: { category: 'State' } },
    dismissible: { control: 'boolean', table: { category: 'Behavior' } },
  },
  args: {
    open: true,
    title: 'Publish Release',
    subtitle: 'Confirm production rollout',
    content: 'This will publish the verified packages to the registry.',
    size: 'md',
    actions: [
      { label: 'Cancel', variant: 'text', color: 'neutral' },
      { label: 'Publish', variant: 'filled', color: 'primary' },
    ],
    onactionclick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-dialog-action-1'));
    await expect(args.onactionclick).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { size: 'sm', alignActions: 'start' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { scrollable: true },
};

export const DisabledAndLoading: Story = {
  args: { dismissible: false, actions: [{ label: 'Locked', disabled: true }] },
};

export const ErrorAndEdgeCases: Story = {
  args: { open: false },
};

export const CustomSlotsAndComposition: Story = {
  args: { showCloseButton: false },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
