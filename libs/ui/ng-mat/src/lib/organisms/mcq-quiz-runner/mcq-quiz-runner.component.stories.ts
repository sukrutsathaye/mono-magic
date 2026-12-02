import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicMcqQuizRunnerComponent } from './mcq-quiz-runner.component';

/** Canonical 7-Category State Matrix stories for `MagicMcqQuizRunnerComponent`. */
const meta = {
  title: 'Organisms/MagicMcqQuizRunnerComponent',
  component: MagicMcqQuizRunnerComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicMcqQuizRunnerComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicMcqQuizRunnerComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicMcqQuizRunnerComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicMcqQuizRunnerComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicMcqQuizRunnerComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicMcqQuizRunnerComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicMcqQuizRunnerComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
