import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicCurationQuestion } from '@mono-magic/atomic-design-interfaces';
import { MagicQuestionCurationPanelComponent } from './question-curation-panel.component';

const SAMPLE_QUESTIONS: readonly MagicCurationQuestion[] = [
  {
    id: 'q1',
    keyword: 'event horizon',
    prompt: 'What is an event horizon, and why can nothing escape from inside it?',
    referenceAnswer: 'The boundary around a black hole beyond which the escape velocity exceeds the speed of light.',
    approved: true,
  },
  {
    id: 'q2',
    keyword: 'accretion disk',
    prompt: 'Explain how an accretion disk forms around a black hole.',
    referenceAnswer: 'Infalling matter with angular momentum spirals inward and heats up through friction.',
    approved: false,
  },
  {
    id: 'q3',
    keyword: 'Karl Schwarzschild',
    prompt: 'What did Karl Schwarzschild contribute to general relativity?',
    approved: false,
  },
];

/**
 * `MagicQuestionCurationPanelComponent` lets a teacher review the questions
 * generated for a topic: filter by approval, search, approve with a toggle,
 * or edit a prompt in place.
 */
const meta: Meta<MagicQuestionCurationPanelComponent> = {
  title: 'Organisms/QuestionCurationPanel',
  component: MagicQuestionCurationPanelComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Generated questions',
    questions: SAMPLE_QUESTIONS,
    searchable: true,
    savingIds: [],
    maxPromptLength: 300,
    elevated: false,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    approvalChange: fn(),
    promptSave: fn(),
    filterChange: fn(),
    searchChange: fn(),
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    questions: { control: 'object', table: { category: 'Content' } },
    filter: {
      control: 'select',
      options: [undefined, 'all', 'pending', 'approved'],
      table: { category: 'State' },
    },
    defaultFilter: {
      control: 'select',
      options: ['all', 'pending', 'approved'],
      table: { category: 'State' },
    },
    searchable: { control: 'boolean', table: { category: 'Behavior' } },
    searchQuery: { control: 'text', table: { category: 'State' } },
    savingIds: { control: 'object', table: { category: 'State' } },
    maxPromptLength: { control: 'number', table: { category: 'Behavior' } },
    emptyMessage: { control: 'text', table: { category: 'Content' } },
    emptyFilterMessage: { control: 'text', table: { category: 'Content' } },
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
    approvalChange: { action: 'approvalChange', table: { category: 'Events' } },
    promptSave: { action: 'promptSave', table: { category: 'Events' } },
    filterChange: { action: 'filterChange', table: { category: 'Events' } },
    searchChange: { action: 'searchChange', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicQuestionCurationPanelComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('1 of 3 approved')).toBeTruthy();
    await userEvent.click(canvas.getAllByRole('switch')[1]);
    await expect(args.approvalChange).toHaveBeenCalledWith({ questionId: 'q2', approved: true });
  },
};

export const Variants: Story = {
  args: {
    elevated: true,
    defaultFilter: 'pending',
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
    disabled: true,
    loading: true,
    savingIds: ['q2'],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const toggle of canvas.getAllByRole('switch')) {
      await expect(toggle).toBeDisabled();
    }
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    questions: [],
    emptyMessage: 'Question generation has not run for this topic yet.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Question generation has not run for this topic yet.')).toBeTruthy();
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    title: undefined,
    searchable: false,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Edit prompt: Explain how/ }));
    const draft = canvas.getByRole('textbox');
    await userEvent.clear(draft);
    await userEvent.type(draft, 'Describe an accretion disk.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(args.promptSave).toHaveBeenCalledWith({
      questionId: 'q2',
      prompt: 'Describe an accretion disk.',
    });
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    color: 'secondary',
    elevated: true,
  },
};
