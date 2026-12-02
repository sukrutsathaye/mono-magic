import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicNotificationFeedComponent } from './notification-feed.component';

/** Canonical 7-Category State Matrix stories for `MagicNotificationFeedComponent`. */
const meta = {
  title: 'Organisms/MagicNotificationFeedComponent',
  component: MagicNotificationFeedComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicNotificationFeedComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicNotificationFeedComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicNotificationFeedComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicNotificationFeedComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicNotificationFeedComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicNotificationFeedComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicNotificationFeedComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
