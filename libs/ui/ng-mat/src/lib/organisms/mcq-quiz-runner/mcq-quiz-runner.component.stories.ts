import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicMcqFeedback,
  MagicMcqQuestion,
} from '@mono-magic/atomic-design-interfaces';
import { MagicMcqQuizRunnerComponent } from './mcq-quiz-runner.component';

const SAMPLE_QUESTIONS: readonly MagicMcqQuestion[] = [
  {
    id: 'q1',
    prompt: 'The boundary beyond which nothing can escape a black hole is called the ____.',
    contextLabel: 'From paragraph 12',
    options: [
      { id: 'a', label: 'event horizon' },
      { id: 'b', label: 'photon sphere' },
      { id: 'c', label: 'accretion disk' },
      { id: 'd', label: 'ergosphere' },
    ],
  },
  {
    id: 'q2',
    prompt: 'Matter spiralling into a black hole forms an ____ that emits X-rays.',
    contextLabel: 'From paragraph 13',
    options: [
      { id: 'a', label: 'accretion disk' },
      { id: 'b', label: 'event horizon' },
      { id: 'c', label: 'singularity' },
    ],
  },
];

const SAMPLE_FEEDBACK: readonly MagicMcqFeedback[] = [
  {
    questionId: 'q1',
    correctOptionId: 'a',
    isCorrect: false,
    explanation: 'The event horizon is the point of no return; the photon sphere lies just outside it.',
  },
  { questionId: 'q2', correctOptionId: 'a', isCorrect: true },
];

/**
 * `MagicMcqQuizRunnerComponent` runs a chapter's multiple-choice quiz one
 * question at a time, submits all answers at once, and then reviews each
 * question with correct/incorrect marks and explanations.
 */
const meta: Meta<MagicMcqQuizRunnerComponent> = {
  title: 'Organisms/McqQuizRunner',
  component: MagicMcqQuizRunnerComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Black Hole · Chapter 2 quiz',
    questions: SAMPLE_QUESTIONS,
    defaultQuestionIndex: 0,
    allowPartialSubmit: false,
    showProgress: true,
    submitLabel: 'Submit answers',
    finishLabel: 'Done',
    previousLabel: 'Previous',
    nextLabel: 'Next',
    emptyMessage: 'No questions are available yet.',
    elevated: true,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    answerChange: fn(),
    questionChange: fn(),
    submitted: fn(),
    finished: fn(),
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    questions: { control: 'object', table: { category: 'Content' } },
    questionIndex: { control: 'number', table: { category: 'State' } },
    defaultQuestionIndex: { control: 'number', table: { category: 'State' } },
    answers: { control: 'object', table: { category: 'State' } },
    feedback: { control: 'object', table: { category: 'State' } },
    allowPartialSubmit: { control: 'boolean', table: { category: 'Behavior' } },
    showProgress: { control: 'boolean', table: { category: 'Behavior' } },
    submitLabel: { control: 'text', table: { category: 'Content' } },
    finishLabel: { control: 'text', table: { category: 'Content' } },
    previousLabel: { control: 'text', table: { category: 'Content' } },
    nextLabel: { control: 'text', table: { category: 'Content' } },
    errorMessage: { control: 'text', table: { category: 'State' } },
    emptyMessage: { control: 'text', table: { category: 'Content' } },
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
    questionChange: { action: 'questionChange', table: { category: 'Events' } },
    submitted: { action: 'submitted', table: { category: 'Events' } },
    finished: { action: 'finished', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicMcqQuizRunnerComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByLabelText('event horizon'));
    await expect(args.answerChange).toHaveBeenCalledWith({ questionId: 'q1', optionId: 'a' });
    await expect(canvas.getByRole('button', { name: 'Submit answers' })).toBeDisabled();

    await userEvent.click(canvas.getByRole('button', { name: /Next/ }));
    await userEvent.click(canvas.getByLabelText('accretion disk'));
    await userEvent.click(canvas.getByRole('button', { name: 'Submit answers' }));
    await expect(args.submitted).toHaveBeenCalledWith({ q1: 'a', q2: 'a' });
  },
};

export const Variants: Story = {
  args: {
    answers: { q1: 'b', q2: 'a' },
    feedback: SAMPLE_FEEDBACK,
    elevated: false,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('1 / 2 correct (50%)')).toBeTruthy();
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
    await expect(args.finished).toHaveBeenCalled();
  },
};

export const SizesAndColors: Story = {
  args: {
    size: 'lg',
    color: 'tertiary',
    answers: { q1: 'c' },
  },
};

export const DisabledAndLoading: Story = {
  args: {
    answers: { q1: 'a', q2: 'a' },
    loading: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(args.submitted).not.toHaveBeenCalled();
    await expect(canvas.getByLabelText('event horizon')).toBeDisabled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    answers: { q1: 'a', q2: 'a' },
    errorMessage: 'Your answers could not be submitted. Try again in a moment.',
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    title: 'Quick check',
    allowPartialSubmit: true,
    showProgress: false,
    submitLabel: 'Check what I have',
    answers: { q1: 'a' },
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    color: 'secondary',
    answers: { q1: 'b', q2: 'a' },
    feedback: SAMPLE_FEEDBACK,
  },
};
