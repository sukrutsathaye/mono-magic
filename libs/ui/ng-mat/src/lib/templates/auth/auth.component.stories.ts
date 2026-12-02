import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicAuthComponent } from './auth.component';

/** Canonical 7-Category State Matrix stories for `MagicAuthComponent`. */
const meta = {
  title: 'Templates/MagicAuthComponent',
  component: MagicAuthComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicAuthComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicAuthComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicAuthComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicAuthComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicAuthComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicAuthComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicAuthComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
