import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicStudyReaderReaderProps } from '@mono-magic/atomic-design-interfaces';
import { MagicStudyReaderTemplateComponent } from './study-reader.component';

const READER: MagicStudyReaderReaderProps = {
  topicTitle: 'Black Hole',
  chapterTitle: 'Formation',
  chapterIndex: 1,
  totalChapters: 3,
  chaptersReadCount: 1,
  highlightTerms: ['event horizon', 'stellar collapse'],
  paragraphs: [
    {
      index: 10,
      heading: 'Stellar collapse',
      text: 'Black holes of stellar mass form when massive stars collapse at the end of their life cycle, a process called stellar collapse.',
    },
    {
      index: 11,
      text: 'Once the core is compressed inside its own event horizon, no known force can stop the collapse.',
    },
  ],
};

const CHAPTERS = [
  { index: 0, title: 'Overview', read: true },
  { index: 1, title: 'Formation' },
  { index: 2, title: 'Observation' },
];

/**
 * `MagicStudyReaderTemplateComponent` is the study page: a collapsible chapter
 * outline, the chapter reader, the learner's progress and a "Practice" button
 * that expands into the quiz launcher. The host opens the same launcher in an
 * end-of-chapter quiz prompt with `quizPromptOpen`.
 */
const meta: Meta<MagicStudyReaderTemplateComponent> = {
  title: 'Templates/StudyReader',
  component: MagicStudyReaderTemplateComponent,
  tags: ['autodocs', 'snapshot'],
  parameters: { layout: 'fullscreen' },
  args: {
    reader: READER,
    chapters: CHAPTERS,
    backLabel: 'Back to library',
    availableMcqCount: 8,
    availableSubjectiveCount: 3,
    defaultMcqCount: 5,
    progress: { chaptersCompleted: 1, totalChapters: 3, scorePercent: 75, quizzesTaken: 2 },
    defaultLauncherOpen: true,
    defaultOutlineCollapsed: false,
    quizPromptOpen: false,
    quizPromptDismissLabel: 'Keep reading',
    back: fn(),
    chapterChange: fn(),
    mcqCountChange: fn(),
    startQuiz: fn(),
    outlineCollapsedChange: fn(),
    launcherOpenChange: fn(),
    quizPromptDismiss: fn(),
    retry: fn(),
  },
  argTypes: {
    reader: { control: 'object', table: { category: 'Content' } },
    chapters: { control: 'object', table: { category: 'Content' } },
    backLabel: { control: 'text', table: { category: 'Content' } },
    availableMcqCount: { control: 'number', table: { category: 'Content' } },
    availableSubjectiveCount: { control: 'number', table: { category: 'Content' } },
    mcqCount: { control: 'number', table: { category: 'State' } },
    defaultMcqCount: { control: 'number', table: { category: 'State' } },
    progress: { control: 'object', table: { category: 'Content' } },
    outlineCollapsed: { control: 'boolean', table: { category: 'State' } },
    defaultOutlineCollapsed: { control: 'boolean', table: { category: 'State' } },
    launcherOpen: { control: 'boolean', table: { category: 'State' } },
    defaultLauncherOpen: { control: 'boolean', table: { category: 'State' } },
    quizPromptOpen: { control: 'boolean', table: { category: 'State' } },
    quizPromptDismissLabel: { control: 'text', table: { category: 'Content' } },
    back: { action: 'back', table: { category: 'Events' } },
    chapterChange: { action: 'chapterChange', table: { category: 'Events' } },
    mcqCountChange: { action: 'mcqCountChange', table: { category: 'Events' } },
    startQuiz: { action: 'startQuiz', table: { category: 'Events' } },
    outlineCollapsedChange: { action: 'outlineCollapsedChange', table: { category: 'Events' } },
    launcherOpenChange: { action: 'launcherOpenChange', table: { category: 'Events' } },
    quizPromptDismiss: { action: 'quizPromptDismiss', table: { category: 'Events' } },
    retry: { action: 'retry', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicStudyReaderTemplateComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Start MCQ quiz/ }));
    await expect(args.startQuiz).toHaveBeenCalledWith({ kind: 'mcq', chapterIndex: 1, questionCount: 5 });
    await userEvent.click(canvas.getByRole('button', { name: /Observation/ }));
    await expect(args.chapterChange).toHaveBeenCalledWith(2);
  },
};

export const Variants: Story = {
  args: {
    reader: { ...READER, showParagraphNumbers: true, showQuizAction: true, focusParagraphIndex: 11 },
    defaultLauncherOpen: false,
    defaultOutlineCollapsed: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Show chapters' }));
    await expect(args.outlineCollapsedChange).toHaveBeenCalledWith(false);
    await userEvent.click(canvas.getByRole('button', { name: 'Hide chapters' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Open the quiz launcher' }));
    await expect(args.launcherOpenChange).toHaveBeenCalledWith(true);
    await userEvent.click(canvas.getByRole('button', { name: 'Close the quiz launcher' }));
    await expect(args.launcherOpenChange).toHaveBeenLastCalledWith(false);
  },
};

/** The end-of-chapter quiz prompt the host opens when a chapter is finished. */
export const EndOfChapterPrompt: Story = {
  args: {
    defaultLauncherOpen: false,
    quizPromptOpen: true,
    progress: { chaptersCompleted: 3, totalChapters: 3, scorePercent: 82 },
  },
};

export const SizesAndColors: Story = {
  args: {
    reader: { ...READER, size: 'sm', color: 'tertiary' },
    mcqCount: 3,
  },
};

export const DisabledAndLoading: Story = {
  args: {
    reader: { ...READER, loading: true },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /Start MCQ quiz/ })).toBeDisabled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    reader: { ...READER, paragraphs: [], errorMessage: 'Could not load this chapter.' },
    availableMcqCount: 0,
    availableSubjectiveCount: 0,
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    backLabel: 'All astronomy topics',
    availableMcqCount: 1,
    availableSubjectiveCount: 6,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Written questions/ }));
    await expect(args.startQuiz).toHaveBeenCalledWith({ kind: 'subjective', chapterIndex: 1 });
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    reader: { ...READER, color: 'secondary' },
  },
};
