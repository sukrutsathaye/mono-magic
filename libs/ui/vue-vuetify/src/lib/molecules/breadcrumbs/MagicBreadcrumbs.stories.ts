import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicBreadcrumbs from './MagicBreadcrumbs.vue';

/** Canonical 7-Category State Matrix stories for `MagicBreadcrumbs`. */
const meta = {
  title: 'Molecules/MagicBreadcrumbs',
  component: MagicBreadcrumbs,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicBreadcrumbs',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicBreadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicBreadcrumbs')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicBreadcrumbs Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicBreadcrumbs Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicBreadcrumbs Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicBreadcrumbs Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
