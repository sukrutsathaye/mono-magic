import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicTopicCatalogGridComponent } from './topic-catalog-grid.component';

/** Canonical 7-Category State Matrix stories for `MagicTopicCatalogGridComponent`. */
const meta = {
  title: 'Organisms/MagicTopicCatalogGridComponent',
  component: MagicTopicCatalogGridComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicTopicCatalogGridComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicTopicCatalogGridComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicTopicCatalogGridComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicTopicCatalogGridComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicTopicCatalogGridComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicTopicCatalogGridComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicTopicCatalogGridComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
