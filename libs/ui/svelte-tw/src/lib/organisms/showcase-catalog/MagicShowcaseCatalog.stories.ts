import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.svelte';

const ITEMS = [
  {
    id: 'svelte-tw',
    title: 'Svelte TW',
    category: 'storybook',
    framework: 'Svelte 5 + Tailwind v4',
    description: '31 Atomic Design components.',
    tags: ['Svelte 5', 'Tailwind'],
    status: 'passing' as const,
    metrics: [{ label: 'Lines', value: 97, threshold: 80 }],
  },
  {
    id: 'fl-mat',
    title: 'Flutter Material',
    category: 'widgetbook',
    framework: 'Flutter 3.50',
    description: 'Material 3 widgets.',
    tags: ['Dart', 'M3'],
    status: 'passing' as const,
  },
];

const meta: Meta<typeof MagicShowcaseCatalog> = {
  title: 'Organisms/ShowcaseCatalog',
  component: MagicShowcaseCatalog,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    columns: { control: 'select', options: [1, 2, 3, 4], table: { category: 'Layout' } },
    searchable: { control: 'boolean', table: { category: 'Features' } },
  },
  args: {
    title: 'Polyglot Showcases',
    subtitle: 'Interactive Storybooks & Widgetbook',
    items: ITEMS,
    searchable: true,
    columns: 3,
    onCategoryChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-showcase-catalog-category-widgetbook'));
    await expect(args.onCategoryChange).toHaveBeenCalledWith('widgetbook');
  },
};

export const Variants: Story = {
  args: { columns: 2 },
};

export const SizesAndColors: Story = {
  args: { columns: 1, color: 'secondary' },
};

export const InteractiveStates: Story = {
  args: { selectedCategory: 'storybook' },
};

export const DisabledAndLoading: Story = {
  args: { searchable: false },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [], emptyMessage: 'No showcases available.' },
};

export const CustomSlotsAndComposition: Story = {
  args: { columns: 4 },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
