import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicTopicCardItem } from '@mono-magic/atomic-design-interfaces';
import { MagicTopicCatalogGridComponent } from './topic-catalog-grid.component';

const SAMPLE_TOPICS: readonly MagicTopicCardItem[] = [
  {
    id: 'black-hole',
    title: 'Black Hole',
    summary: 'A region of spacetime where gravity prevents anything from escaping.',
    sourceLabel: 'Wikipedia',
    updatedLabel: 'Updated 2 days ago',
    paragraphCount: 128,
    keywordCount: 85,
    approvedKeywordCount: 85,
    status: 'ready',
    progressPercent: 40,
    tags: ['astrophysics', 'relativity'],
  },
  {
    id: 'proton',
    title: 'Proton',
    summary: 'A subatomic particle with a positive electric charge.',
    sourceLabel: 'Wikipedia',
    updatedLabel: 'Updated today',
    paragraphCount: 57,
    keywordCount: 57,
    approvedKeywordCount: 12,
    status: 'needs-review',
    tags: ['particle physics'],
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis',
    sourceLabel: 'Markdown',
    paragraphCount: 0,
    status: 'ingesting',
    progressPercent: 65,
  },
];

/**
 * `MagicTopicCatalogGridComponent` is the Reflective Learning topic library
 * organism: a searchable, status-filterable card grid whose actions depend on
 * the viewer's role (students read, teachers and admins also curate).
 */
const meta: Meta<MagicTopicCatalogGridComponent> = {
  title: 'Organisms/TopicCatalogGrid',
  component: MagicTopicCatalogGridComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Topic library',
    subtitle: 'Pick a topic to read, then quiz yourself chapter by chapter.',
    topics: SAMPLE_TOPICS,
    role: 'student',
    searchable: true,
    searchQuery: '',
    searchPlaceholder: 'Search topics',
    defaultStatusFilter: 'all',
    columns: 3,
    emptyMessage: 'No topics yet.',
    emptyFilterMessage: 'No topics match your search.',
    elevated: false,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    searchChange: fn(),
    statusFilterChange: fn(),
    actionClick: fn(),
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    subtitle: { control: 'text', table: { category: 'Content' } },
    topics: { control: 'object', table: { category: 'Content' } },
    actions: { control: 'object', table: { category: 'Content' } },
    role: {
      control: 'select',
      options: ['student', 'teacher', 'admin'],
      table: { category: 'Behavior' },
    },
    searchable: { control: 'boolean', table: { category: 'Behavior' } },
    searchQuery: { control: 'text', table: { category: 'State' } },
    searchPlaceholder: { control: 'text', table: { category: 'Content' } },
    showStatusFilter: { control: 'boolean', table: { category: 'Behavior' } },
    statusFilter: {
      control: 'select',
      options: ['all', 'ready', 'ingesting', 'needs-review', 'failed'],
      table: { category: 'State' },
    },
    defaultStatusFilter: {
      control: 'select',
      options: ['all', 'ready', 'ingesting', 'needs-review', 'failed'],
      table: { category: 'State' },
    },
    columns: {
      control: 'select',
      options: [1, 2, 3, 4],
      table: { category: 'Layout' },
    },
    emptyMessage: { control: 'text', table: { category: 'Content' } },
    emptyFilterMessage: { control: 'text', table: { category: 'Content' } },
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
    searchChange: { action: 'searchChange', table: { category: 'Events' } },
    statusFilterChange: {
      action: 'statusFilterChange',
      table: { category: 'Events' },
    },
    actionClick: { action: 'actionClick', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicTopicCatalogGridComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Black Hole')).toBeTruthy();

    await userEvent.click(canvas.getByRole('button', { name: 'Read Black Hole' }));
    await expect(args.actionClick).toHaveBeenCalledWith(
      expect.objectContaining({
        topic: expect.objectContaining({ id: 'black-hole' }),
        action: expect.objectContaining({ id: 'read' }),
      }),
    );
    await expect(canvas.queryByRole('button', { name: 'Curate Black Hole' })).toBeNull();
  },
};

export const Variants: Story = {
  args: {
    role: 'teacher',
    title: 'Teacher library',
    elevated: true,
    columns: 2,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Curate Proton' })).toBeEnabled();
    await expect(canvas.getByRole('button', { name: 'Read Proton' })).toBeDisabled();
  },
};

export const SizesAndColors: Story = {
  args: {
    size: 'sm',
    color: 'secondary',
    columns: 4,
    role: 'admin',
  },
};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    loading: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const read = canvas.getByRole('button', { name: 'Read Black Hole' });
    await expect(read).toBeDisabled();
    await expect(args.actionClick).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    role: 'teacher',
    topics: [
      ...SAMPLE_TOPICS,
      {
        id: 'dna',
        title: 'DNA with an unusually long title that has to wrap across lines',
        paragraphCount: 12,
        status: 'failed',
      },
    ],
    defaultStatusFilter: 'failed',
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    title: 'Practice',
    actions: [
      { id: 'read', label: 'Read', icon: 'menu_book' },
      { id: 'quiz', label: 'Quiz', icon: 'quiz', variant: 'tonal' },
    ],
    searchQuery: 'physics',
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    role: 'teacher',
    color: 'tertiary',
    elevated: true,
  },
};
