import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicReaderParagraph } from '@mono-magic/atomic-design-interfaces';
import { MagicChapterReaderComponent } from './chapter-reader.component';

const SAMPLE_PARAGRAPHS: readonly MagicReaderParagraph[] = [
  {
    index: 10,
    heading: 'Formation',
    text: 'Stellar black holes form when a massive star runs out of fuel and collapses under its own gravity.',
  },
  {
    index: 11,
    text: 'The boundary beyond which nothing can escape is called the event horizon. Its radius is the Schwarzschild radius.',
  },
  {
    index: 12,
    text: 'Matter falling toward a black hole forms an accretion disk that heats up and emits X-rays.',
  },
];

/**
 * `MagicChapterReaderComponent` is the Reflective Learning reader organism: one
 * chapter of a topic at a time with keyword highlighting, a reading progress
 * bar, Previous/Next navigation and a "Quiz me on this chapter" action.
 */
const meta: Meta<MagicChapterReaderComponent> = {
  title: 'Organisms/ChapterReader',
  component: MagicChapterReaderComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    topicTitle: 'Black Hole',
    chapterIndex: 1,
    totalChapters: 13,
    paragraphs: SAMPLE_PARAGRAPHS,
    highlightTerms: ['event horizon', 'accretion disk', 'Schwarzschild radius'],
    showParagraphNumbers: false,
    showProgress: true,
    showQuizAction: true,
    quizActionLabel: 'Quiz me on this chapter',
    previousLabel: 'Previous',
    nextLabel: 'Next',
    emptyMessage: 'This chapter has no text yet.',
    elevated: true,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    chapterChange: fn(),
    quizClick: fn(),
    retry: fn(),
  },
  argTypes: {
    topicTitle: { control: 'text', table: { category: 'Content' } },
    chapterTitle: { control: 'text', table: { category: 'Content' } },
    chapterIndex: { control: 'number', table: { category: 'State' } },
    totalChapters: { control: 'number', table: { category: 'State' } },
    paragraphs: { control: 'object', table: { category: 'Content' } },
    chaptersReadCount: { control: 'number', table: { category: 'State' } },
    highlightTerms: { control: 'object', table: { category: 'Content' } },
    showParagraphNumbers: { control: 'boolean', table: { category: 'Behavior' } },
    showProgress: { control: 'boolean', table: { category: 'Behavior' } },
    showQuizAction: { control: 'boolean', table: { category: 'Behavior' } },
    quizActionLabel: { control: 'text', table: { category: 'Content' } },
    previousLabel: { control: 'text', table: { category: 'Content' } },
    nextLabel: { control: 'text', table: { category: 'Content' } },
    canGoPrevious: { control: 'boolean', table: { category: 'State' } },
    canGoNext: { control: 'boolean', table: { category: 'State' } },
    errorMessage: { control: 'text', table: { category: 'State' } },
    emptyMessage: { control: 'text', table: { category: 'Content' } },
    elevated: { control: 'boolean', table: { category: 'Appearance' } },
    color: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'neutral',
      ],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    chapterChange: { action: 'chapterChange', table: { category: 'Events' } },
    quizClick: { action: 'quizClick', table: { category: 'Events' } },
    retry: { action: 'retry', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicChapterReaderComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('event horizon')).toBeTruthy();

    await userEvent.click(canvas.getByRole('button', { name: /Next/ }));
    await expect(args.chapterChange).toHaveBeenCalledWith(2);

    await userEvent.click(canvas.getByRole('button', { name: /Quiz me/ }));
    await expect(args.quizClick).toHaveBeenCalledWith(1);
  },
};

export const Variants: Story = {
  args: {
    chapterTitle: 'Formation and event horizons',
    showParagraphNumbers: true,
    elevated: false,
    chaptersReadCount: 6,
  },
};

export const SizesAndColors: Story = {
  args: {
    size: 'lg',
    color: 'tertiary',
  },
};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    loading: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /Next/ })).toBeDisabled();
    await expect(args.chapterChange).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    chapterIndex: 0,
    totalChapters: 1,
    errorMessage: 'The API did not answer. Check your connection and try again.',
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /Previous/ })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await expect(args.retry).toHaveBeenCalled();
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    showQuizAction: false,
    previousLabel: 'Back',
    nextLabel: 'Continue reading',
    highlightTerms: [],
    size: 'sm',
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    color: 'secondary',
    chapterIndex: 12,
    chaptersReadCount: 12,
  },
};
