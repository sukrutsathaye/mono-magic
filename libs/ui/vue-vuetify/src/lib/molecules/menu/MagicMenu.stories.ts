import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicMenu from './MagicMenu.vue';

/** Canonical 7-Category State Matrix stories for `MagicMenu`. */
const meta = {
  title: 'Molecules/MagicMenu',
  component: MagicMenu,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicMenu',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicMenu')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicMenu Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicMenu Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicMenu Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicMenu Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
