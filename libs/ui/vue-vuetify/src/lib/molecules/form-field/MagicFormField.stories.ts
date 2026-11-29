import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicFormField from './MagicFormField.vue';

/** Canonical 7-Category State Matrix stories for `MagicFormField`. */
const meta = {
  title: 'Molecules/MagicFormField',
  component: MagicFormField,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicFormField',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicFormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicFormField')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicFormField Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicFormField Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicFormField Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicFormField Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
