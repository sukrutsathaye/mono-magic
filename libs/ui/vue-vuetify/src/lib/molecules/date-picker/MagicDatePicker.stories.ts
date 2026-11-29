import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicDatePicker from './MagicDatePicker.vue';

const meta: Meta<typeof MagicDatePicker> = {
  title: 'Molecules/DatePicker',
  component: MagicDatePicker,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    mode: { control: 'select', options: ['single', 'range'] },
    appearance: { control: 'select', options: ['outlined', 'filled'] },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Session Date',
    hint: 'Pick a target date',
    value: '2026-11-29',
    mode: 'single',
    appearance: 'outlined',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByDisplayValue('2026-11-29')).toBeTruthy();
  },
};

export const Variants: Story = {
  args: {
    mode: 'range',
    rangeValue: { start: '2026-11-01', end: '2026-11-15' },
  },
};

export const SizesAndColors: Story = {
  args: { appearance: 'filled', color: 'secondary', size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { clearable: true, enableTime: true, value: '2026-11-29T09:30' },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { errorText: 'Date is out of range' },
};

export const CustomSlotsAndComposition: Story = {
  args: { minDate: '2026-01-01', maxDate: '2026-12-31' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
