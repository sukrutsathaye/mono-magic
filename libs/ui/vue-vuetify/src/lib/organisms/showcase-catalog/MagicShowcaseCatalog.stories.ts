import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.vue';

/** Canonical 7-Category State Matrix stories for `MagicShowcaseCatalog`. */
const meta = {
  title: 'Organisms/MagicShowcaseCatalog',
  component: MagicShowcaseCatalog,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicShowcaseCatalog',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicShowcaseCatalog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicShowcaseCatalog')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicShowcaseCatalog Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicShowcaseCatalog Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicShowcaseCatalog Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicShowcaseCatalog Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
