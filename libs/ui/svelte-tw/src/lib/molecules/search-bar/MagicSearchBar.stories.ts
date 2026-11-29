import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicSearchBar from './MagicSearchBar.svelte';

const meta: Meta<typeof MagicSearchBar> = {
  title: 'Molecules/SearchBar',
  component: MagicSearchBar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    buttonVariant: { control: 'select', options: ['filled', 'tonal', 'outlined', 'elevated', 'text'], table: { category: 'Button' } },
    buttonColor: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'], table: { category: 'Button' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    placeholder: 'Search components...',
    submitLabel: 'Search',
    buttonVariant: 'filled',
    buttonColor: 'primary',
    size: 'md',
    onsearch: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByTestId('magic-search-bar-input-input');
    await userEvent.type(input, 'button');
    await userEvent.click(canvas.getByTestId('magic-search-bar-submit'));
    await expect(args.onsearch).toHaveBeenCalledWith('button');
  },
};

export const Variants: Story = {
  args: { buttonVariant: 'tonal', buttonColor: 'secondary' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg', buttonColor: 'tertiary' },
};

export const InteractiveStates: Story = {
  args: { query: 'svelte-tw', label: 'Filter' },
};

export const DisabledAndLoading: Story = {
  args: { loading: true, query: 'Searching...' },
};

export const ErrorAndEdgeCases: Story = {
  args: { disabled: true, placeholder: 'Search unavailable' },
};

export const CustomSlotsAndComposition: Story = {
  args: { label: 'Catalog Query', submitLabel: 'Go', buttonVariant: 'outlined' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
