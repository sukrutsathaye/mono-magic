import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicSidebarComponent } from './sidebar.component';

/** Canonical 7-Category State Matrix stories for `MagicSidebarComponent`. */
const meta = {
  title: 'Organisms/MagicSidebarComponent',
  component: MagicSidebarComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicSidebarComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicSidebarComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicSidebarComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicSidebarComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicSidebarComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicSidebarComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicSidebarComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
