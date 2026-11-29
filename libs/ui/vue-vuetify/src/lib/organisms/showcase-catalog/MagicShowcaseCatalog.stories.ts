import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.vue';

const ITEMS = [
  {
    id: 'react-mui',
    title: 'React + MUI v9',
    packageName: '@mono-magic/react-mui',
    category: 'storybook',
    description: 'React 19 Material 3 UI library',
    tags: ['React 19', 'MUI v9'],
    status: 'passing' as const,
    primaryHref: './react-mui/',
    metrics: [{ label: 'Lines', value: 96, threshold: 80 }],
  },
  {
    id: 'vue-vuetify',
    title: 'Vue + Vuetify 3',
    packageName: '@mono-magic/vue-vuetify',
    category: 'storybook',
    description: 'Vue 3.5 Material 3 UI library',
    tags: ['Vue 3', 'Vuetify 3'],
    status: 'passing' as const,
    primaryHref: './vue-vuetify/',
    metrics: [{ label: 'Lines', value: 93.3, threshold: 80 }],
  },
  {
    id: 'fl-mat',
    title: 'Flutter + M3',
    packageName: 'fl_mat',
    category: 'widgetbook',
    description: 'Flutter Material 3 Widgetbook',
    tags: ['Flutter', 'Dart'],
    status: 'passing' as const,
    primaryHref: './fl-mat/',
    metrics: [{ label: 'Lines', value: 94.5, threshold: 80 }],
  },
];

const meta: Meta<typeof MagicShowcaseCatalog> = {
  title: 'Organisms/ShowcaseCatalog',
  component: MagicShowcaseCatalog,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    columns: { control: 'select', options: [1, 2, 3, 4] },
    searchable: { control: 'boolean' },
  },
  args: {
    title: 'Polyglot Showcases',
    subtitle: 'Interactive Storybooks & Widgetbook',
    items: ITEMS,
    searchable: true,
    columns: 3,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('widgetbook'));
    await expect(canvas.getByTestId('showcase-card-fl-mat')).toBeTruthy();
  },
};

export const Variants: Story = {
  args: { columns: 2 },
};

export const SizesAndColors: Story = {
  args: { columns: 1 },
};

export const InteractiveStates: Story = {
  args: { selectedCategory: 'storybook' },
};

export const DisabledAndLoading: Story = {
  args: { items: [{ ...ITEMS[0], status: 'pending' as const }] },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [], emptyMessage: 'No showcases match filter.' },
};

export const CustomSlotsAndComposition: Story = {
  args: { columns: 3 },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
