import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicQuizResultSummaryComponent } from './quiz-result-summary.component';

/** Canonical 7-Category State Matrix stories for `MagicQuizResultSummaryComponent`. */
const meta = {
  title: 'Organisms/MagicQuizResultSummaryComponent',
  component: MagicQuizResultSummaryComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicQuizResultSummaryComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicQuizResultSummaryComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicQuizResultSummaryComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicQuizResultSummaryComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicQuizResultSummaryComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicQuizResultSummaryComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicQuizResultSummaryComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
