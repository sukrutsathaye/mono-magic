import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicCurationKeyword } from '@mono-magic/atomic-design-interfaces';
import { MagicKeywordCurationDeckComponent } from './keyword-curation-deck.component';

const SAMPLE_KEYWORDS: readonly MagicCurationKeyword[] = [
  {
    id: 'k1',
    term: 'event horizon',
    contextSnippet: 'The boundary beyond which nothing can escape is called the event horizon.',
    frequency: 7,
    tags: ['NN NN'],
    decision: 'approved',
  },
  {
    id: 'k2',
    term: 'accretion disk',
    contextSnippet: 'Matter falling toward a black hole forms an accretion disk that emits X-rays.',
    frequency: 4,
    tags: ['NN NN'],
  },
  {
    id: 'k3',
    term: 'Karl Schwarzschild',
    contextSnippet: 'Karl Schwarzschild found the first modern solution of general relativity.',
    frequency: 2,
    tags: ['person'],
  },
];

/**
 * `MagicKeywordCurationDeckComponent` lets a teacher approve or reject the
 * keywords extracted from a topic, one card at a time, with live counters.
 */
const meta: Meta<MagicKeywordCurationDeckComponent> = {
  title: 'Organisms/KeywordCurationDeck',
  component: MagicKeywordCurationDeckComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    topicTitle: 'Black Hole',
    keywords: SAMPLE_KEYWORDS,
    autoAdvance: true,
    showContext: true,
    highlightInContext: true,
    approveLabel: 'Approve',
    rejectLabel: 'Reject',
    elevated: true,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    decision: fn(),
    indexChange: fn(),
    finished: fn(),
  },
  argTypes: {
    topicTitle: { control: 'text', table: { category: 'Content' } },
    keywords: { control: 'object', table: { category: 'Content' } },
    currentIndex: { control: 'number', table: { category: 'State' } },
    defaultIndex: { control: 'number', table: { category: 'State' } },
    autoAdvance: { control: 'boolean', table: { category: 'Behavior' } },
    showContext: { control: 'boolean', table: { category: 'Behavior' } },
    highlightInContext: { control: 'boolean', table: { category: 'Behavior' } },
    approveLabel: { control: 'text', table: { category: 'Content' } },
    rejectLabel: { control: 'text', table: { category: 'Content' } },
    completeMessage: { control: 'text', table: { category: 'Content' } },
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
    decision: { action: 'decision', table: { category: 'Events' } },
    indexChange: { action: 'indexChange', table: { category: 'Events' } },
    finished: { action: 'finished', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicKeywordCurationDeckComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('accretion disk', { selector: 'p' })).toBeTruthy();
    await userEvent.click(canvas.getByRole('button', { name: /Approve/ }));
    await expect(args.decision).toHaveBeenCalledWith({ keywordId: 'k2', decision: 'approved' });
    await expect(canvas.getByText('Karl Schwarzschild', { selector: 'p' })).toBeTruthy();
  },
};

export const Variants: Story = {
  args: {
    keywords: SAMPLE_KEYWORDS.map((k) => ({ ...k, decision: k.decision ?? 'rejected' })),
    elevated: false,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Finish' }));
    await expect(args.finished).toHaveBeenCalled();
  },
};

export const SizesAndColors: Story = {
  args: {
    size: 'sm',
    color: 'tertiary',
  },
};

export const DisabledAndLoading: Story = {
  args: {
    loading: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /Approve/ })).toBeDisabled();
    await expect(args.decision).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    keywords: [],
    emptyMessage: 'Keyword extraction has not finished for this topic yet.',
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    approveLabel: 'Keep',
    rejectLabel: 'Drop',
    showContext: false,
    autoAdvance: false,
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    color: 'secondary',
    defaultIndex: 2,
  },
};
