import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicNotificationFeed from './MagicNotificationFeed.vue';

/** Canonical 7-Category State Matrix stories for `MagicNotificationFeed`. */
const meta = {
  title: 'Organisms/MagicNotificationFeed',
  component: MagicNotificationFeed,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicNotificationFeed',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicNotificationFeed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicNotificationFeed')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicNotificationFeed Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicNotificationFeed Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicNotificationFeed Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicNotificationFeed Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
