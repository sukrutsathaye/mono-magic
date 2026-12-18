import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicSubjectiveGrade } from '@mono-magic/atomic-design-interfaces';
import { MagicSubjectiveQuizRunnerComponent } from './subjective-quiz-runner.component';

const SAMPLE_GRADE: MagicSubjectiveGrade = {
  similarityScore: 0.82,
  band: 'likely-ok',
  referenceAnswer:
    'The event horizon is the boundary around a black hole beyond which nothing, not even light, can escape.',
  feedback: 'Good start. Mention that even light cannot escape to make the answer complete.',
};

/**
 * `MagicSubjectiveQuizRunnerComponent` asks a written-answer question, submits
 * it for semantic grading, and shows the similarity meter, grade band,
 * reference answer and feedback.
 */
const meta: Meta<MagicSubjectiveQuizRunnerComponent> = {
  title: 'Organisms/SubjectiveQuizRunner',
  component: MagicSubjectiveQuizRunnerComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Black Hole',
    questionNumber: 1,
    totalQuestions: 5,
    prompt: 'In your own words, what is an event horizon?',
    keyword: 'event horizon',
    answerLabel: 'Your answer',
    answerPlaceholder: 'Explain in your own words',
    minAnswerLength: 10,
    submitLabel: 'Check my answer',
    nextLabel: 'Next question',
    retryLabel: 'Try again',
    allowRetry: true,
    elevated: true,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    answerChange: fn(),
    submitted: fn(),
    next: fn(),
    retry: fn(),
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    questionNumber: { control: 'number', table: { category: 'Content' } },
    totalQuestions: { control: 'number', table: { category: 'Content' } },
    prompt: { control: 'text', table: { category: 'Content' } },
    keyword: { control: 'text', table: { category: 'Content' } },
    answer: { control: 'text', table: { category: 'State' } },
    answerLabel: { control: 'text', table: { category: 'Content' } },
    answerPlaceholder: { control: 'text', table: { category: 'Content' } },
    minAnswerLength: { control: 'number', table: { category: 'Behavior' } },
    maxAnswerLength: { control: 'number', table: { category: 'Behavior' } },
    grade: { control: 'object', table: { category: 'State' } },
    submitLabel: { control: 'text', table: { category: 'Content' } },
    nextLabel: { control: 'text', table: { category: 'Content' } },
    retryLabel: { control: 'text', table: { category: 'Content' } },
    allowRetry: { control: 'boolean', table: { category: 'Behavior' } },
    errorMessage: { control: 'text', table: { category: 'State' } },
    elevated: { control: 'boolean', table: { category: 'Appearance' } },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    answerChange: { action: 'answerChange', table: { category: 'Events' } },
    submitted: { action: 'submitted', table: { category: 'Events' } },
    next: { action: 'next', table: { category: 'Events' } },
    retry: { action: 'retry', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicSubjectiveQuizRunnerComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const submit = canvas.getByRole('button', { name: 'Check my answer' });
    await expect(submit).toBeDisabled();
    await userEvent.type(
      canvas.getByTestId('subjective-quiz-answer'),
      'The point where nothing can escape',
    );
    await userEvent.click(submit);
    await expect(args.submitted).toHaveBeenCalledWith('The point where nothing can escape');
  },
};

export const Variants: Story = {
  args: {
    answer: 'The point around a black hole where nothing can get out.',
    grade: SAMPLE_GRADE,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('82% match with the reference')).toBeTruthy();
    await userEvent.click(canvas.getByRole('button', { name: /Next question/ }));
    await expect(args.next).toHaveBeenCalled();
  },
};

export const SizesAndColors: Story = {
  args: {
    size: 'lg',
    color: 'tertiary',
    answer: 'A boundary in spacetime.',
    grade: { ...SAMPLE_GRADE, similarityScore: 0.41, band: 'likely-wrong', feedback: undefined },
  },
};

export const DisabledAndLoading: Story = {
  args: {
    answer: 'The point where nothing can escape.',
    loading: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('subjective-quiz-answer')).toBeDisabled();
    await expect(args.submitted).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    answer: 'The point where nothing can escape.',
    errorMessage: 'Grading is unavailable right now. Your answer is kept; try again shortly.',
    maxAnswerLength: 280,
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    title: 'Definition drill',
    keyword: undefined,
    questionNumber: undefined,
    allowRetry: false,
    answer: 'Gravity wins.',
    grade: { ...SAMPLE_GRADE, similarityScore: 0.12, band: 'wrong' },
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    color: 'secondary',
    answer: 'The boundary beyond which nothing, not even light, escapes.',
    grade: { ...SAMPLE_GRADE, similarityScore: 0.94, band: 'correct', feedback: undefined },
  },
};
