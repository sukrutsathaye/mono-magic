import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicTopicCardItem } from '@mono-magic/atomic-design-interfaces';
import { MagicTopicLibraryTemplateComponent } from './topic-library.component';

const TOPICS: readonly MagicTopicCardItem[] = [
  {
    id: 'black-hole',
    title: 'Black Hole',
    summary: 'Regions of spacetime where gravity is so strong that nothing can escape.',
    sourceLabel: 'Wikipedia',
    paragraphCount: 42,
    chapterCount: 5,
    keywordCount: 24,
    approvedKeywordCount: 24,
    status: 'ready',
    progressPercent: 40,
    tags: ['astronomy'],
  },
  {
    id: 'neutron-star',
    title: 'Neutron Star',
    summary: 'The collapsed core of a massive supergiant star.',
    sourceLabel: 'Wikipedia',
    paragraphCount: 30,
    chapterCount: 3,
    keywordCount: 18,
    approvedKeywordCount: 9,
    status: 'needs-review',
    tags: ['astronomy'],
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis',
    summary: 'How plants turn light into chemical energy.',
    sourceLabel: 'Markdown',
    paragraphCount: 18,
    chapterCount: 2,
    status: 'ingesting',
    progressPercent: 55,
    tags: ['biology'],
  },
];

/**
 * `MagicTopicLibraryTemplateComponent` is the home page after sign-in: the
 * navbar, a heading with headline stats, and the role-aware topic catalog.
 */
const meta: Meta<MagicTopicLibraryTemplateComponent> = {
  title: 'Templates/TopicLibrary',
  component: MagicTopicLibraryTemplateComponent,
  tags: ['autodocs', 'snapshot'],
  parameters: { layout: 'fullscreen' },
  args: {
    brandTitle: 'Reflective Learning',
    navItems: [
      { id: 'library', label: 'Library', icon: 'local_library', active: true },
      { id: 'progress', label: 'Progress', icon: 'insights' },
    ],
    userName: 'Ada Lovelace',
    role: 'student',
    heading: 'Your topics',
    subheading: 'Pick a topic and read it one chapter at a time.',
    stats: [],
    primaryActionLabel: 'Add topic',
    catalog: { topics: TOPICS, columns: 3 },
    navigated: fn(),
    userMenuSelect: fn(),
    primaryAction: fn(),
    searchChange: fn(),
    statusFilterChange: fn(),
    actionClicked: fn(),
  },
  argTypes: {
    brandTitle: { control: 'text', table: { category: 'Content' } },
    navItems: { control: 'object', table: { category: 'Content' } },
    userName: { control: 'text', table: { category: 'Content' } },
    userMenuItems: { control: 'object', table: { category: 'Content' } },
    role: { control: 'inline-radio', options: ['student', 'teacher', 'admin'], table: { category: 'State' } },
    heading: { control: 'text', table: { category: 'Content' } },
    subheading: { control: 'text', table: { category: 'Content' } },
    stats: { control: 'object', table: { category: 'Content' } },
    primaryActionLabel: { control: 'text', table: { category: 'Content' } },
    catalog: { control: 'object', table: { category: 'Content' } },
    navigated: { action: 'navigated', table: { category: 'Events' } },
    userMenuSelect: { action: 'userMenuSelect', table: { category: 'Events' } },
    primaryAction: { action: 'primaryAction', table: { category: 'Events' } },
    searchChange: { action: 'searchChange', table: { category: 'Events' } },
    statusFilterChange: { action: 'statusFilterChange', table: { category: 'Events' } },
    actionClicked: { action: 'actionClicked', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicTopicLibraryTemplateComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Your topics' })).toBeTruthy();
    await expect(canvas.queryByRole('button', { name: /Add topic/ })).toBeNull();
    await userEvent.click(canvas.getAllByRole('button', { name: /Read/ })[0]);
    await expect(args.actionClicked).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  args: {
    role: 'teacher',
    heading: 'Class topics',
    subheading: 'Review keywords and questions before students see them.',
    stats: [
      { id: 'ready', label: 'Ready', value: 1 },
      { id: 'review', label: 'Needs review', value: 1 },
      { id: 'ingesting', label: 'Ingesting', value: 1 },
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Add topic/ }));
    await expect(args.primaryAction).toHaveBeenCalled();
  },
};

export const SizesAndColors: Story = {
  args: {
    role: 'admin',
    catalog: { topics: TOPICS, columns: 2, size: 'sm', color: 'tertiary', elevated: true },
  },
};

export const DisabledAndLoading: Story = {
  args: {
    role: 'teacher',
    catalog: { topics: TOPICS, loading: true, disabled: true },
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    catalog: {
      topics: [],
      emptyMessage: 'No topics have been published yet. Check back soon.',
    },
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    navItems: [],
    userName: undefined,
    heading: 'Astronomy',
    subheading: undefined,
    catalog: {
      topics: TOPICS.slice(0, 2),
      columns: 2,
      searchable: false,
      actions: [{ id: 'read', label: 'Start reading', icon: 'menu_book' }],
    },
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    role: 'teacher',
    catalog: { topics: TOPICS, color: 'secondary' },
  },
};
