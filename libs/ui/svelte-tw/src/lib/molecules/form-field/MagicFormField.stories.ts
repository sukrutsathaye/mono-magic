import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, within } from 'storybook/test';
import MagicFormField from './MagicFormField.svelte';

const meta: Meta<typeof MagicFormField> = {
  title: 'Molecules/FormField',
  component: MagicFormField,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['outlined', 'filled'], table: { category: 'Appearance' } },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Sizing' } },
    floatLabel: { control: 'select', options: ['auto', 'always'], table: { category: 'Behavior' } },
    subscriptSizing: { control: 'select', options: ['fixed', 'dynamic'], table: { category: 'Layout' } },
    required: { control: 'boolean', table: { category: 'Validation' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'Workspace Email',
    hint: 'Used for CI notifications',
    appearance: 'outlined',
    size: 'md',
    required: true,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('magic-form-field-label')).toHaveTextContent('Workspace Email');
  },
};

export const Variants: Story = {
  args: { appearance: 'filled', label: 'Filled Field' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg', label: 'Large Field' },
};

export const InteractiveStates: Story = {
  args: { floatLabel: 'always', subscriptSizing: 'dynamic' },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true, label: 'Disabled Field' },
};

export const ErrorAndEdgeCases: Story = {
  args: { errorText: 'Please enter a valid email address.' },
};

export const CustomSlotsAndComposition: Story = {
  args: { hideRequiredMarker: true, label: 'Optional Marker Hidden' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
