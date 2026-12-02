import type { Meta, StoryObj } from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { MagicSubjectiveQuizRunnerComponent } from './subjective-quiz-runner.component';

/** Canonical 7-Category State Matrix stories for `MagicSubjectiveQuizRunnerComponent`. */
const meta = {
  title: 'Organisms/MagicSubjectiveQuizRunnerComponent',
  component: MagicSubjectiveQuizRunnerComponent,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    label: 'MagicSubjectiveQuizRunnerComponent',
    disabled: false,
    loading: false,
  },
} satisfies Meta<typeof MagicSubjectiveQuizRunnerComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MagicSubjectiveQuizRunnerComponent')).toBeTruthy();
  },
};

export const Variants: Story = { args: { label: 'MagicSubjectiveQuizRunnerComponent Variants' } };
export const SizesAndColors: Story = { args: { label: 'MagicSubjectiveQuizRunnerComponent Sizes & Colors' } };
export const DisabledAndLoading: Story = { args: { disabled: true, loading: true } };
export const ErrorAndEdgeCases: Story = { args: { label: 'MagicSubjectiveQuizRunnerComponent Edge Case' } };
export const CustomSlotsAndComposition: Story = { args: { label: 'MagicSubjectiveQuizRunnerComponent Slots' } };
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
