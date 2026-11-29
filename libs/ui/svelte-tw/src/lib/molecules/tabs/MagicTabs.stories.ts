import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicTabs from './MagicTabs.svelte';

const ITEMS = [
  { id: 'overview', label: 'Overview', content: 'Component overview.', badgeContent: 2 },
  { id: 'api', label: 'API', content: 'Props and events.' },
  { id: 'a11y', label: 'Accessibility', content: 'ARIA compliance.', disabled: true },
];

const meta: Meta<typeof MagicTabs> = {
  title: 'Molecules/Tabs',
  component: MagicTabs,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'], table: { category: 'Layout' } },
    variant: { control: 'select', options: ['primary', 'secondary'], table: { category: 'Appearance' } },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary'], table: { category: 'Color' } },
  },
  args: {
    items: ITEMS,
    defaultActiveTabId: 'overview',
    orientation: 'horizontal',
    variant: 'primary',
    color: 'primary',
    ontabchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-tabs-tab-api'));
    await expect(args.ontabchange).toHaveBeenCalledWith('api', ITEMS[1]);
  },
};

export const Variants: Story = {
  args: { orientation: 'vertical', variant: 'secondary' },
};

export const SizesAndColors: Story = {
  args: { color: 'secondary', size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { scrollable: true, lazy: true },
};

export const DisabledAndLoading: Story = {
  args: { items: ITEMS.map((i) => ({ ...i, disabled: true })) },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [{ id: 'only', label: 'Only Tab', content: 'Single tab content.' }] },
};

export const CustomSlotsAndComposition: Story = {
  args: { orientation: 'vertical' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
