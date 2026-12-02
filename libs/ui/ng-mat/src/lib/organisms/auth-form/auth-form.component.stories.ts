import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicAuthFormComponent } from './auth-form.component';

/** Canonical 7-Category State Matrix stories for `MagicAuthFormComponent`. */
const meta = {
  title: 'Organisms/MagicAuthFormComponent',
  component: MagicAuthFormComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicAuthFormComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicAuthFormComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicAuthFormComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicAuthFormComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicAuthFormComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicAuthFormComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicAuthFormComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
