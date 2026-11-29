import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicAlert from './MagicAlert.vue';

/** Canonical 7-Category State Matrix stories for `MagicAlert`. */
const meta = {
  title: 'Molecules/MagicAlert',
  component: MagicAlert,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicAlert',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicAlert')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicAlert Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicAlert Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicAlert Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicAlert Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
