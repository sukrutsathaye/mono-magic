import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicListItem from './MagicListItem.svelte';

const meta: Meta<typeof MagicListItem> = {
  title: 'Molecules/ListItem',
  component: MagicListItem,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['standard', 'outlined', 'filled'], table: { category: 'Appearance' } },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'], table: { category: 'Color' } },
    selectable: { control: 'boolean', table: { category: 'Behavior' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    dense: { control: 'boolean', table: { category: 'Layout' } },
  },
  args: {
    primaryText: 'Svelte 5 Runes',
    secondaryText: 'Tailwind v4 + Bits UI',
    leadingAvatarText: 'S5',
    trailingBadge: 12,
    selectable: true,
    appearance: 'outlined',
    onclick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-list-item'));
    await expect(args.onclick).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { appearance: 'filled', selected: true },
};

export const SizesAndColors: Story = {
  args: { dense: true, color: 'secondary' },
};

export const InteractiveStates: Story = {
  args: { interactive: true, trailingIcon: '›' },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { overlineText: 'DEPRECATED', trailingText: 'v1.0' },
};

export const CustomSlotsAndComposition: Story = {
  args: { divider: true, leadingIcon: '⚡', leadingAvatarText: undefined },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
