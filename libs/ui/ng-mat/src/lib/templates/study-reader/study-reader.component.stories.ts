import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicStudyReaderComponent } from './study-reader.component';

/** Canonical 7-Category State Matrix stories for `MagicStudyReaderComponent`. */
const meta = {
  title: 'Templates/MagicStudyReaderComponent',
  component: MagicStudyReaderComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicStudyReaderComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicStudyReaderComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicStudyReaderComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicStudyReaderComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicStudyReaderComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicStudyReaderComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicStudyReaderComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
