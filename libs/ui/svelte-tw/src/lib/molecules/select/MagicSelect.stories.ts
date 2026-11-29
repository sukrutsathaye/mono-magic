import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicSelect from './MagicSelect.svelte';

const OPTIONS = [
  { value: 'svelte', label: 'Svelte 5' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'react', label: 'React 19' },
  { value: 'angular', label: 'Angular 22', disabled: true },
];

const meta: Meta<typeof MagicSelect> = {
  title: 'Molecules/Select',
  component: MagicSelect,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['outlined', 'filled'], table: { category: 'Appearance' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    multiple: { control: 'boolean', table: { category: 'Behavior' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    required: { control: 'boolean', table: { category: 'Validation' } },
  },
  args: {
    label: 'UI Framework',
    placeholder: 'Choose framework',
    options: OPTIONS,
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
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.click(canvas.getByTestId('magic-select-option-svelte'));
    await expect(args.onchange).toHaveBeenCalledWith('svelte');
  },
};

export const Variants: Story = {
  args: { appearance: 'filled', value: 'vue' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg', value: 'react' },
};

export const InteractiveStates: Story = {
  args: { multiple: true, customTriggerSummary: true, value: ['svelte', 'vue'] },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true, value: 'svelte' },
};

export const ErrorAndEdgeCases: Story = {
  args: { errorText: 'Please select at least one framework.', required: true },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    optionGroups: [
      { label: 'Web', options: [{ value: 'svelte', label: 'Svelte 5' }, { value: 'vue', label: 'Vue 3' }] },
    ],
    options: [],
  },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
