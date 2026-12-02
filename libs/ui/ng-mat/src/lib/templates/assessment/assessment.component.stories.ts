import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicAssessmentMcqProps,
  MagicAssessmentResultProps,
  MagicAssessmentSubjectiveProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicAssessmentTemplateComponent } from './assessment.component';

const MCQ: MagicAssessmentMcqProps = {
  title: 'Multiple choice',
  questions: [
    {
      id: 'q1',
      prompt: 'What lies at the boundary beyond which nothing can escape a black hole?',
      options: [
        { id: 'a', label: 'The event horizon' },
        { id: 'b', label: 'The accretion disk' },
        { id: 'c', label: 'The photon sphere' },
      ],
    },
    {
      id: 'q2',
      prompt: 'What emits X-rays around a black hole?',
      options: [
        { id: 'a', label: 'The singularity' },
        { id: 'b', label: 'The accretion disk' },
      ],
    },
  ],
};

const SUBJECTIVE: MagicAssessmentSubjectiveProps = {
  title: 'Written answers',
  questionNumber: 1,
  totalQuestions: 3,
  keyword: 'event horizon',
  prompt: 'In your own words, what is an event horizon?',
};

const RESULT: MagicAssessmentResultProps = {
  title: 'Chapter 2 results',
  correctCount: 1,
  totalCount: 2,
  items: [
    { id: 'q1', prompt: 'What lies at the boundary?', isCorrect: true, userAnswer: 'The event horizon' },
    {
      id: 'q2',
      prompt: 'What emits X-rays around a black hole?',
      isCorrect: false,
      userAnswer: 'The singularity',
      expectedAnswer: 'The accretion disk',
    },
  ],
};

/**
 * `MagicAssessmentTemplateComponent` is the quiz page: a header, then the
 * MCQ runner, the written-answer runner or the result summary by `mode`.
 */
const meta: Meta<MagicAssessmentTemplateComponent> = {
  title: 'Templates/Assessment',
  component: MagicAssessmentTemplateComponent,
  tags: ['autodocs', 'snapshot'],
  parameters: { layout: 'fullscreen' },
  args: {
    topicTitle: 'Black Hole',
    chapterLabel: 'Chapter 2: Formation',
    backLabel: 'Back to reading',
    mode: 'mcq',
    mcq: MCQ,
    subjective: SUBJECTIVE,
    result: RESULT,
    back: fn(),
    mcqAnswerChange: fn(),
    mcqQuestionChange: fn(),
    mcqSubmitted: fn(),
    mcqFinished: fn(),
    subjectiveAnswerChange: fn(),
    subjectiveSubmitted: fn(),
    subjectiveNext: fn(),
    subjectiveRetry: fn(),
    resultFilterChange: fn(),
    resultRetry: fn(),
    resultContinue: fn(),
  },
  argTypes: {
    topicTitle: { control: 'text', table: { category: 'Content' } },
    chapterLabel: { control: 'text', table: { category: 'Content' } },
    backLabel: { control: 'text', table: { category: 'Content' } },
    mode: { control: 'inline-radio', options: ['mcq', 'subjective', 'result'], table: { category: 'State' } },
    mcq: { control: 'object', table: { category: 'Content' } },
    subjective: { control: 'object', table: { category: 'Content' } },
    result: { control: 'object', table: { category: 'Content' } },
    back: { action: 'back', table: { category: 'Events' } },
    mcqAnswerChange: { action: 'mcqAnswerChange', table: { category: 'Events' } },
    mcqQuestionChange: { action: 'mcqQuestionChange', table: { category: 'Events' } },
    mcqSubmitted: { action: 'mcqSubmitted', table: { category: 'Events' } },
    mcqFinished: { action: 'mcqFinished', table: { category: 'Events' } },
    subjectiveAnswerChange: { action: 'subjectiveAnswerChange', table: { category: 'Events' } },
    subjectiveSubmitted: { action: 'subjectiveSubmitted', table: { category: 'Events' } },
    subjectiveNext: { action: 'subjectiveNext', table: { category: 'Events' } },
    subjectiveRetry: { action: 'subjectiveRetry', table: { category: 'Events' } },
    resultFilterChange: { action: 'resultFilterChange', table: { category: 'Events' } },
    resultRetry: { action: 'resultRetry', table: { category: 'Events' } },
    resultContinue: { action: 'resultContinue', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicAssessmentTemplateComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'The event horizon' }));
    await expect(args.mcqAnswerChange).toHaveBeenCalledWith({ questionId: 'q1', optionId: 'a' });
    await userEvent.click(canvas.getByRole('button', { name: /Back to reading/ }));
    await expect(args.back).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  args: { mode: 'subjective' },
};

export const SizesAndColors: Story = {
  args: {
    mode: 'result',
    result: { ...RESULT, size: 'sm', color: 'tertiary', elevated: true },
  },
};

export const DisabledAndLoading: Story = {
  args: {
    mode: 'subjective',
    subjective: { ...SUBJECTIVE, answer: 'The edge of a black hole.', loading: true },
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    mcq: { questions: [], errorMessage: 'Could not load the quiz. Try again in a moment.' },
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    mode: 'result',
    chapterLabel: undefined,
    backLabel: 'Library',
    result: { ...RESULT, showRetry: false, continueLabel: 'Next chapter' },
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Next chapter/ }));
    await expect(args.resultContinue).toHaveBeenCalled();
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    mcq: { ...MCQ, color: 'secondary' },
  },
};
