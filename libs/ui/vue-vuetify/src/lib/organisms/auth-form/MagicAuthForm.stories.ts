import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicAuthForm from './MagicAuthForm.vue';

/** Canonical 7-Category State Matrix stories for `MagicAuthForm`. */
const meta = {
  title: 'Organisms/MagicAuthForm',
  component: MagicAuthForm,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicAuthForm',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicAuthForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicAuthForm')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicAuthForm Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicAuthForm Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicAuthForm Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicAuthForm Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
