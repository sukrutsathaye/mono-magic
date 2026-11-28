import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicNavbarComponent } from './navbar.component';

/** Canonical 7-Category State Matrix stories for `MagicNavbarComponent`. */
const meta = {
  title: 'Organisms/MagicNavbarComponent',
  component: MagicNavbarComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicNavbarComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicNavbarComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicNavbarComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicNavbarComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicNavbarComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicNavbarComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicNavbarComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
