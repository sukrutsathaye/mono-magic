import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicBreadcrumbs from './MagicBreadcrumbs.svelte';

const ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'libs', label: 'Libraries', href: '#libs' },
  { id: 'ui', label: 'UI', href: '#ui' },
  { id: 'svelte', label: 'Svelte TW', current: true },
];

const meta: Meta<typeof MagicBreadcrumbs> = {
  title: 'Molecules/Breadcrumbs',
  component: MagicBreadcrumbs,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'], table: { category: 'Color' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    items: ITEMS,
    separator: '/',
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
    await userEvent.click(canvas.getByTestId('magic-breadcrumbs-item-home'));
    await expect(args.onitemclick).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { separator: '›' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg', color: 'secondary' },
};

export const InteractiveStates: Story = {
  args: { maxItems: 2 },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [{ id: 'root', label: 'Root', current: true }] },
};

export const CustomSlotsAndComposition: Story = {
  args: { separator: '•', items: ITEMS.map((i) => ({ ...i, icon: '📁' })) },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
