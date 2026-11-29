import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicPagination from './MagicPagination.svelte';

const meta: Meta<typeof MagicPagination> = {
  title: 'Molecules/Pagination',
  component: MagicPagination,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    variant: { control: 'select', options: ['text', 'outlined', 'filled'], table: { category: 'Appearance' } },
    shape: { control: 'select', options: ['rounded', 'circular'], table: { category: 'Appearance' } },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary'], table: { category: 'Color' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    totalItems: 95,
    pageSize: 10,
    defaultPage: 2,
    showFirstLast: true,
    showTotalCount: true,
    variant: 'outlined',
    shape: 'rounded',
    onpagechange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-pagination-next'));
    await expect(args.onpagechange).toHaveBeenCalledWith(3);
  },
};

export const Variants: Story = {
  args: { variant: 'filled', shape: 'circular' },
};

export const SizesAndColors: Story = {
  args: { color: 'secondary', size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { showPageSizeSelector: true, defaultPage: 5 },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { totalItems: 0, showTotalCount: true },
};

export const CustomSlotsAndComposition: Story = {
  args: { siblingCount: 2, boundaryCount: 2, defaultPage: 5 },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
