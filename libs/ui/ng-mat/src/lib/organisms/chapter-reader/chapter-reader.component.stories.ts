import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicChapterReaderComponent } from './chapter-reader.component';

/** Canonical 7-Category State Matrix stories for `MagicChapterReaderComponent`. */
const meta = {
  title: 'Organisms/MagicChapterReaderComponent',
  component: MagicChapterReaderComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicChapterReaderComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicChapterReaderComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicChapterReaderComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicChapterReaderComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicChapterReaderComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicChapterReaderComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicChapterReaderComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
