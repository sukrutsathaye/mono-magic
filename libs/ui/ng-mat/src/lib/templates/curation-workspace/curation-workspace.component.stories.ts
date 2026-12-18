import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicCurationKeywordsProps,
  MagicCurationQuestionsProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicCurationWorkspaceTemplateComponent } from './curation-workspace.component';

const KEYWORDS: MagicCurationKeywordsProps = {
  keywords: [
    {
      id: 'k1',
      term: 'event horizon',
      contextSnippet: 'The boundary beyond which nothing can escape is called the event horizon.',
      frequency: 7,
      decision: 'approved',
    },
    {
      id: 'k2',
      term: 'accretion disk',
      contextSnippet: 'Matter falling toward a black hole forms an accretion disk that emits X-rays.',
      frequency: 4,
    },
    {
      id: 'k3',
      term: 'Karl Schwarzschild',
      contextSnippet: 'Karl Schwarzschild found the first modern solution of general relativity.',
      frequency: 2,
      tags: ['person'],
    },
  ],
};

const QUESTIONS: MagicCurationQuestionsProps = {
  questions: [
    {
      id: 'q1',
      keyword: 'event horizon',
      prompt: 'What is an event horizon, and why can nothing escape from inside it?',
      referenceAnswer: 'The boundary beyond which the escape velocity exceeds the speed of light.',
      approved: true,
    },
    {
      id: 'q2',
      keyword: 'accretion disk',
      prompt: 'Explain how an accretion disk forms around a black hole.',
      approved: false,
    },
  ],
};

/**
 * `MagicCurationWorkspaceTemplateComponent` is the teacher/admin workspace for
 * one topic: tabs for keyword review, question review and content ingestion.
 */
const meta: Meta<MagicCurationWorkspaceTemplateComponent> = {
  title: 'Templates/CurationWorkspace',
  component: MagicCurationWorkspaceTemplateComponent,
  tags: ['autodocs', 'snapshot'],
  parameters: { layout: 'fullscreen' },
  args: {
    topicTitle: 'Black Hole',
    subtitle: 'Wikipedia · 42 paragraphs · needs review',
    backLabel: 'Back to library',
    keywords: KEYWORDS,
    questions: QUESTIONS,
    back: fn(),
    tabChange: fn(),
    keywordDecision: fn(),
    keywordIndexChange: fn(),
    keywordFinished: fn(),
    questionApprovalChange: fn(),
    questionPromptSave: fn(),
    questionFilterChange: fn(),
    questionSearchChange: fn(),
    ingestionValuesChange: fn(),
    ingestionSubmitted: fn(),
    ingestionReset: fn(),
  },
  argTypes: {
    topicTitle: { control: 'text', table: { category: 'Content' } },
    subtitle: { control: 'text', table: { category: 'Content' } },
    backLabel: { control: 'text', table: { category: 'Content' } },
    availableTabs: { control: 'object', table: { category: 'Behavior' } },
    activeTab: {
      control: 'select',
      options: [undefined, 'keywords', 'questions', 'ingestion'],
      table: { category: 'State' },
    },
    defaultTab: {
      control: 'select',
      options: [undefined, 'keywords', 'questions', 'ingestion'],
      table: { category: 'State' },
    },
    keywords: { control: 'object', table: { category: 'Content' } },
    questions: { control: 'object', table: { category: 'Content' } },
    ingestion: { control: 'object', table: { category: 'Content' } },
    back: { action: 'back', table: { category: 'Events' } },
    tabChange: { action: 'tabChange', table: { category: 'Events' } },
    keywordDecision: { action: 'keywordDecision', table: { category: 'Events' } },
    keywordIndexChange: { action: 'keywordIndexChange', table: { category: 'Events' } },
    keywordFinished: { action: 'keywordFinished', table: { category: 'Events' } },
    questionApprovalChange: { action: 'questionApprovalChange', table: { category: 'Events' } },
    questionPromptSave: { action: 'questionPromptSave', table: { category: 'Events' } },
    questionFilterChange: { action: 'questionFilterChange', table: { category: 'Events' } },
    questionSearchChange: { action: 'questionSearchChange', table: { category: 'Events' } },
    ingestionValuesChange: { action: 'ingestionValuesChange', table: { category: 'Events' } },
    ingestionSubmitted: { action: 'ingestionSubmitted', table: { category: 'Events' } },
    ingestionReset: { action: 'ingestionReset', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicCurationWorkspaceTemplateComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Approve/ }));
    await expect(args.keywordDecision).toHaveBeenCalledWith({ keywordId: 'k2', decision: 'approved' });
    await userEvent.click(canvas.getByRole('tab', { name: /Questions/ }));
    await expect(args.tabChange).toHaveBeenCalledWith('questions');
  },
};

export const Variants: Story = {
  args: { defaultTab: 'questions' },
};

export const SizesAndColors: Story = {
  args: {
    keywords: { ...KEYWORDS, size: 'sm', color: 'tertiary' },
    questions: { ...QUESTIONS, size: 'sm', color: 'tertiary' },
  },
};

export const DisabledAndLoading: Story = {
  args: {
    availableTabs: ['keywords', 'questions', 'ingestion'],
    activeTab: 'ingestion',
    ingestion: {
      defaultValues: { title: 'Black Hole', query: 'Black hole' },
      progress: { stage: 'generating', percent: 70, message: 'Generating questions' },
    },
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    keywords: { keywords: [], emptyMessage: 'Keyword extraction has not finished for this topic yet.' },
    questions: { questions: [] },
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    topicTitle: 'New topic',
    subtitle: undefined,
    keywords: undefined,
    questions: undefined,
    ingestion: { title: 'Add content', llmAvailable: true },
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    keywords: { ...KEYWORDS, color: 'secondary' },
  },
};
