import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicNavbar from './MagicNavbar.vue';

/** Canonical 7-Category State Matrix stories for `MagicNavbar`. */
const meta = {
  title: 'Organisms/MagicNavbar',
  component: MagicNavbar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicNavbar',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicNavbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicNavbar')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicNavbar Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicNavbar Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicNavbar Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicNavbar Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
