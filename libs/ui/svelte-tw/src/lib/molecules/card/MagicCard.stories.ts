import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicCard from './MagicCard.svelte';

const meta: Meta<typeof MagicCard> = {
  title: 'Molecules/Card',
  component: MagicCard,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['raised', 'outlined'], table: { category: 'Appearance' } },
    variant: { control: 'select', options: ['basic', 'with-actions', 'with-chips'], table: { category: 'Appearance' } },
    imageSize: { control: 'select', options: ['small', 'medium', 'large', 'extra-large', 'full'], table: { category: 'Media' } },
    alignActions: { control: 'select', options: ['start', 'end'], table: { category: 'Layout' } },
  },
  args: {
    title: 'Mono-Magic UI Card',
    subtitle: 'Svelte 5 + Tailwind v4',
    content: 'Contract-first Material 3 card supporting actions, chips, and media.',
    appearance: 'raised',
    variant: 'with-actions',
    width: '360px',
    actions: [
      { label: 'Cancel', variant: 'text', color: 'neutral' },
      { label: 'Explore', variant: 'filled', color: 'primary' },
    ],
    chips: [
      { label: 'Svelte 5', selected: true },
      { label: 'Tailwind v4' },
    ],
    onactionclick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-card-action-1'));
    await expect(args.onactionclick).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { appearance: 'outlined', variant: 'with-chips' },
};

export const SizesAndColors: Story = {
  args: { width: '440px', alignActions: 'start' },
};

export const InteractiveStates: Story = {
  args: { variant: 'with-actions' },
};

export const DisabledAndLoading: Story = {
  args: {
    actions: [{ label: 'Locked Action', disabled: true, variant: 'filled' }],
  },
};

export const ErrorAndEdgeCases: Story = {
  args: { title: 'Minimal Card', subtitle: undefined, content: 'No actions or chips.', actions: [], chips: [] },
};

export const CustomSlotsAndComposition: Story = {
  args: { appearance: 'outlined', variant: 'with-actions' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
