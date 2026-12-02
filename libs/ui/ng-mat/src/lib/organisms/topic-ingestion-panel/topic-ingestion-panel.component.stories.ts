import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicTopicIngestionPanelComponent } from './topic-ingestion-panel.component';

/**
 * `MagicTopicIngestionPanelComponent` is the admin form that starts topic
 * ingestion from Wikipedia, pasted text/Markdown or a PDF/EPUB URL, then
 * follows the job stage by stage.
 */
const meta: Meta<MagicTopicIngestionPanelComponent> = {
  title: 'Organisms/TopicIngestionPanel',
  component: MagicTopicIngestionPanelComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Add a topic',
    showLlmToggle: true,
    llmAvailable: false,
    submitLabel: 'Start ingestion',
    resetLabel: 'Ingest another topic',
    elevated: false,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    valuesChange: fn(),
    submitted: fn(),
    resetRequested: fn(),
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    values: { control: 'object', table: { category: 'State' } },
    defaultValues: { control: 'object', table: { category: 'State' } },
    availableSources: { control: 'object', table: { category: 'Behavior' } },
    showLlmToggle: { control: 'boolean', table: { category: 'Behavior' } },
    llmAvailable: { control: 'boolean', table: { category: 'Behavior' } },
    progress: { control: 'object', table: { category: 'State' } },
    errors: { control: 'object', table: { category: 'State' } },
    submitLabel: { control: 'text', table: { category: 'Content' } },
    resetLabel: { control: 'text', table: { category: 'Content' } },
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
    valuesChange: { action: 'valuesChange', table: { category: 'Events' } },
    submitted: { action: 'submitted', table: { category: 'Events' } },
    resetRequested: { action: 'resetRequested', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicTopicIngestionPanelComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const submit = canvas.getByRole('button', { name: 'Start ingestion' });
    await expect(submit).toBeDisabled();
    const [title, query] = canvas.getAllByRole('textbox');
    await userEvent.type(title, 'Black Hole');
    await userEvent.type(query, 'Black hole');
    await userEvent.click(canvas.getByRole('button', { name: 'Start ingestion' }));
    await expect(args.submitted).toHaveBeenCalledWith({
      title: 'Black Hole',
      source: 'wikipedia',
      query: 'Black hole',
    });
  },
};

export const Variants: Story = {
  args: {
    elevated: true,
    llmAvailable: true,
    defaultValues: {
      title: 'Black Hole',
      source: 'markdown',
      content: '# Black holes\n\nA black hole is a region of spacetime where gravity is so strong that nothing can escape.',
      useLlm: true,
    },
  },
};

export const SizesAndColors: Story = {
  args: {
    size: 'sm',
    color: 'tertiary',
    defaultValues: { title: 'Neutron Star', source: 'pdf', query: 'https://example.org/neutron-stars.pdf' },
    progress: { stage: 'generating', percent: 72, message: 'Generating questions' },
  },
};

export const DisabledAndLoading: Story = {
  args: {
    defaultValues: { title: 'Black Hole', query: 'Black hole' },
    progress: { stage: 'extracting', percent: 40, message: 'Extracting keywords' },
    loading: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const field of canvas.getAllByRole('textbox')) {
      await expect(field).toBeDisabled();
    }
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    defaultValues: { title: '', query: 'Blak hole' },
    errors: { form: 'Could not start ingestion. Check the fields below.', title: 'Title is required' },
    progress: { stage: 'failed', percent: 20, message: 'Wikipedia has no article named "Blak hole".' },
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Ingest another topic' }));
    await expect(args.resetRequested).toHaveBeenCalled();
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    title: undefined,
    availableSources: ['raw-text', 'markdown'],
    showLlmToggle: false,
    submitLabel: 'Import text',
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    color: 'secondary',
    elevated: true,
    defaultValues: { title: 'Black Hole', query: 'Black hole' },
    progress: { stage: 'ready', percent: 100, message: 'Topic ready: 24 keywords, 48 questions' },
  },
};
