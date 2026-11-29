import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicDataTableComponent } from './data-table.component';

/** Canonical 7-Category State Matrix stories for `MagicDataTableComponent`. */
const meta = {
  title: 'Organisms/MagicDataTableComponent',
  component: MagicDataTableComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicDataTableComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicDataTableComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicDataTableComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicDataTableComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicDataTableComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicDataTableComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicDataTableComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
