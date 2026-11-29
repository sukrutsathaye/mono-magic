import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicAccordion from './MagicAccordion.vue';

/** Canonical 7-Category State Matrix stories for `MagicAccordion`. */
const meta = {
  title: 'Molecules/MagicAccordion',
  component: MagicAccordion,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicAccordion',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicAccordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicAccordion')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicAccordion Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicAccordion Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicAccordion Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicAccordion Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
