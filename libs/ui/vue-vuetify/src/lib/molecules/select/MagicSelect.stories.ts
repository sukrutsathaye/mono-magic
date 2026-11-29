import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicSelect from './MagicSelect.vue';

/** Canonical 7-Category State Matrix stories for `MagicSelect`. */
const meta = {
  title: 'Molecules/MagicSelect',
  component: MagicSelect,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicSelect',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicSelect')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicSelect Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicSelect Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicSelect Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicSelect Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
