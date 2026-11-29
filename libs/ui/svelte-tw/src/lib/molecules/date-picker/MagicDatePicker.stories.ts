import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicDatePicker from './MagicDatePicker.svelte';

const meta: Meta<typeof MagicDatePicker> = {
  title: 'Molecules/DatePicker',
  component: MagicDatePicker,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    mode: { control: 'select', options: ['single', 'range'], table: { category: 'Behavior' } },
    appearance: { control: 'select', options: ['outlined', 'filled'], table: { category: 'Appearance' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    clearable: { control: 'boolean', table: { category: 'Behavior' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'Release Date',
    mode: 'single',
    value: '2026-11-29',
    clearable: true,
    appearance: 'outlined',
    size: 'md',
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-date-picker-clear'));
    await expect(args.onchange).toHaveBeenCalledWith(null);
  },
};

export const Variants: Story = {
  args: { mode: 'range', label: 'Sprint Window', rangeValue: { start: '2026-11-01', end: '2026-11-14' } },
};

export const SizesAndColors: Story = {
  args: { size: 'lg', appearance: 'filled' },
};

export const InteractiveStates: Story = {
  args: { enableTime: true, value: '2026-11-29T10:30' },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { errorText: 'Date must be in the future.', required: true },
};

export const CustomSlotsAndComposition: Story = {
  args: { hint: 'Format: YYYY-MM-DD', minDate: '2026-01-01', maxDate: '2026-12-31' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
