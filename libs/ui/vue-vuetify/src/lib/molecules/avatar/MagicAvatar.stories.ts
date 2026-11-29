import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicAvatar from './MagicAvatar.vue';

/** Canonical 7-Category State Matrix stories for `MagicAvatar`. */
const meta = {
  title: 'Molecules/MagicAvatar',
  component: MagicAvatar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicAvatar',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicAvatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicAvatar')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicAvatar Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicAvatar Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicAvatar Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicAvatar Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
