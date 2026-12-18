import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicQuizResultItem } from '@mono-magic/atomic-design-interfaces';
import { MagicQuizResultSummaryComponent } from './quiz-result-summary.component';

const MCQ_ITEMS: readonly MagicQuizResultItem[] = [
  {
    id: 'q1',
    prompt: 'What lies at the boundary beyond which nothing can escape?',
    isCorrect: true,
    userAnswer: 'The event horizon',
    expectedAnswer: 'The event horizon',
  },
  {
    id: 'q2',
    prompt: 'What emits X-rays around a black hole?',
    isCorrect: false,
    userAnswer: 'The singularity',
    expectedAnswer: 'The accretion disk',
    explanation: 'Matter in the accretion disk heats up as it spirals inward.',
    sourceParagraphIndex: 6,
  },
  {
    id: 'q3',
    prompt: 'Who found the first modern solution of general relativity for a black hole?',
    isCorrect: true,
    userAnswer: 'Karl Schwarzschild',
    expectedAnswer: 'Karl Schwarzschild',
  },
];

const SUBJECTIVE_ITEMS: readonly MagicQuizResultItem[] = [
  {
    id: 's1',
    prompt: 'Define an event horizon.',
    isCorrect: true,
    userAnswer: 'The edge of a black hole past which light cannot get out.',
    expectedAnswer: 'The boundary beyond which nothing, not even light, can escape.',
    similarity: 0.86,
    band: 'correct',
  },
  {
    id: 's2',
    prompt: 'Explain how an accretion disk forms.',
    isCorrect: false,
    userAnswer: 'Planets line up around the hole.',
    expectedAnswer: 'Infalling matter with angular momentum spirals inward and heats up.',
    similarity: 0.38,
    band: 'likely-wrong',
    explanation: 'Mention angular momentum and heating.',
  },
];

/**
 * `MagicQuizResultSummaryComponent` closes a quiz with the score, a pass/fail
 * verdict and a filterable review of every question.
 */
const meta: Meta<MagicQuizResultSummaryComponent> = {
  title: 'Organisms/QuizResultSummary',
  component: MagicQuizResultSummaryComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Chapter 1 quiz',
    kind: 'mcq',
    correctCount: 2,
    totalCount: 3,
    passPercent: 60,
    items: MCQ_ITEMS,
    showRetry: true,
    showContinue: true,
    retryLabel: 'Try again',
    continueLabel: 'Back to reading',
    reviewSourceLabel: 'Reread paragraph',
    elevated: false,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    filterChange: fn(),
    reviewSource: fn(),
    retry: fn(),
    continued: fn(),
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    kind: { control: 'inline-radio', options: ['mcq', 'subjective'], table: { category: 'Content' } },
    correctCount: { control: 'number', table: { category: 'Content' } },
    totalCount: { control: 'number', table: { category: 'Content' } },
    passPercent: { control: { type: 'range', min: 0, max: 100 }, table: { category: 'Behavior' } },
    items: { control: 'object', table: { category: 'Content' } },
    filter: {
      control: 'select',
      options: [undefined, 'all', 'missed', 'correct'],
      table: { category: 'State' },
    },
    defaultFilter: { control: 'select', options: ['all', 'missed', 'correct'], table: { category: 'State' } },
    showRetry: { control: 'boolean', table: { category: 'Behavior' } },
    showContinue: { control: 'boolean', table: { category: 'Behavior' } },
    retryLabel: { control: 'text', table: { category: 'Content' } },
    continueLabel: { control: 'text', table: { category: 'Content' } },
    reviewSourceLabel: { control: 'text', table: { category: 'Content' } },
    elevated: { control: 'boolean', table: { category: 'Appearance' } },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      table: { category: 'Appearance' },
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], table: { category: 'Appearance' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    filterChange: { action: 'filterChange', table: { category: 'Events' } },
    reviewSource: { action: 'reviewSource', table: { category: 'Events' } },
    retry: { action: 'retry', table: { category: 'Events' } },
    continued: { action: 'continued', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicQuizResultSummaryComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('2 of 3 correct')).toBeTruthy();
    await userEvent.click(canvas.getByRole('button', { name: /Reread paragraph 7/ }));
    await expect(args.reviewSource).toHaveBeenCalledWith(MCQ_ITEMS[1]);
    await userEvent.click(canvas.getByRole('button', { name: /Back to reading/ }));
    await expect(args.continued).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  args: {
    kind: 'subjective',
    title: 'Written answers',
    correctCount: 1,
    totalCount: 2,
    items: SUBJECTIVE_ITEMS,
    elevated: true,
  },
};

export const SizesAndColors: Story = {
  args: {
    size: 'sm',
    color: 'tertiary',
    defaultFilter: 'missed',
  },
};

export const DisabledAndLoading: Story = {
  args: {
    loading: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /Try again/ })).toBeDisabled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    correctCount: 0,
    totalCount: 3,
    items: MCQ_ITEMS.map((item) => ({ ...item, isCorrect: false })),
    defaultFilter: 'correct',
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('No questions here.')).toBeTruthy();
    await userEvent.click(canvas.getByRole('button', { name: /Try again/ }));
    await expect(args.retry).toHaveBeenCalled();
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    title: undefined,
    correctCount: 3,
    totalCount: 3,
    items: MCQ_ITEMS.map((item) => ({ ...item, isCorrect: true })),
    showRetry: false,
    continueLabel: 'Next chapter',
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    color: 'secondary',
    kind: 'subjective',
    correctCount: 1,
    totalCount: 2,
    items: SUBJECTIVE_ITEMS,
  },
};
