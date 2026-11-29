import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicShowcaseItem } from '@mono-magic/atomic-design-interfaces';
import { MagicShowcaseCatalogComponent } from './showcase-catalog.component';

const SAMPLE_ITEMS: readonly MagicShowcaseItem[] = [
  {
    id: 'react-mui',
    title: 'React + MUI v9',
    packageName: '@mono-magic/react-mui',
    category: 'storybook',
    framework: 'React 19',
    description: 'Material 3 React component library with Storybook visual tests.',
    tags: ['react', 'mui', 'm3'],
    primaryHref: '#react-mui',
    primaryLabel: 'Open Storybook',
    secondaryHref: '#react-mui-cov',
    secondaryLabel: 'Coverage',
    metrics: [
      { label: 'Lines', value: 93, threshold: 80 },
      { label: 'Branches', value: 86, threshold: 80 },
    ],
    status: 'passing',
  },
  {
    id: 'ng-mat',
    title: 'Angular + Material v22',
    packageName: '@mono-magic/ng-mat',
    category: 'storybook',
    framework: 'Angular 22',
    description: 'Signal-first standalone Angular Material components.',
    tags: ['angular', 'signals'],
    primaryHref: '#ng-mat',
    primaryLabel: 'Open Storybook',
    secondaryHref: '#ng-mat-cov',
    secondaryLabel: 'Coverage',
    metrics: [
      { label: 'Lines', value: 89, threshold: 80 },
      { label: 'Branches', value: 82, threshold: 80 },
    ],
    status: 'passing',
  },
  {
    id: 'fl-mat',
    title: 'Flutter Material 3',
    packageName: '@mono-magic/fl-mat',
    category: 'widgetbook',
    framework: 'Flutter >=3.50',
    description: 'Cross-platform Material 3 widgets and Widgetbook catalog.',
    tags: ['flutter', 'dart', 'widgetbook'],
    primaryHref: '#fl-mat',
    primaryLabel: 'Open Widgetbook',
    metrics: [{ label: 'Lines', value: 74, threshold: 80 }],
    status: 'warning',
  },
  {
    id: 'ts-core',
    title: 'TypeScript Core Utils',
    packageName: '@mono-magic/ts-core',
    category: 'utils',
    framework: 'TypeScript',
    description: 'Pure Result monads, validation guards, and immutable helpers.',
    tags: ['utils', 'result'],
    primaryHref: '#ts-core',
    primaryLabel: 'Inspect Docs',
    metrics: [{ label: 'Lines', value: 97, threshold: 90 }],
    status: 'passing',
  },
];

/** Canonical 7-Category State Matrix stories for `MagicShowcaseCatalogComponent`. */
const meta: Meta<MagicShowcaseCatalogComponent> = {
  title: 'Organisms/ShowcaseCatalog',
  component: MagicShowcaseCatalogComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Monorepo Showcases',
    subtitle: 'Interactive component libraries, widgetbooks, and utility packages.',
    items: SAMPLE_ITEMS,
    searchable: true,
    searchPlaceholder: 'Search showcases...',
    columns: 2,
    emptyMessage: 'No showcase items matched your filter.',
    loading: false,
    disabled: false,
    color: 'primary',
    size: 'md',
    categoryChange: fn(),
    searchChange: fn(),
    selectItem: fn(),
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    subtitle: { control: 'text', table: { category: 'Content' } },
    columns: {
      control: 'select',
      options: [1, 2, 3, 4],
      table: { category: 'Layout' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      table: { category: 'Appearance' },
    },
    searchable: { control: 'boolean', table: { category: 'Behavior' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
};

export default meta;
type Story = StoryObj<MagicShowcaseCatalogComponent>;

/** 1. Default interactive catalog with category chips, search, metrics, and actions. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('showcase-card-react-mui')).toBeTruthy();
    const widgetbookBtn = canvas.getByRole('option', { name: /widgetbook/i });
    await userEvent.click(widgetbookBtn);
    await expect(canvas.getByTestId('showcase-card-fl-mat')).toBeTruthy();
    await expect(canvas.queryByTestId('showcase-card-react-mui')).toBeNull();
    const allBtn = canvas.getByRole('option', { name: /All/i });
    await userEvent.click(allBtn);
    await expect(canvas.getByTestId('showcase-card-react-mui')).toBeTruthy();
  },
};

/** 2. Variants showcasing 3-column layout without search toolbar. */
export const Variants: Story = {
  args: {
    title: '3-Column Showcase Grid',
    subtitle: 'Compact multi-column catalog layout.',
    columns: 3,
    searchable: false,
    items: SAMPLE_ITEMS.slice(0, 3),
  },
};

/** 3. Sizes & Colors with secondary intent and compact density. */
export const SizesAndColors: Story = {
  args: {
    title: 'Secondary Compact Catalog',
    subtitle: 'Compact spacing with secondary semantic color intent.',
    color: 'secondary',
    size: 'sm',
    columns: 2,
    searchable: false,
    items: SAMPLE_ITEMS.slice(0, 2),
  },
};

/** 4. Interactive States covering all four status badges and metric thresholds. */
export const InteractiveStates: Story = {
  args: {
    title: 'Health & Threshold Matrix',
    subtitle: 'Passing, Warning, Failing, and Pending status indicators.',
    columns: 2,
    searchable: false,
    items: [
      {
        id: 'status-passing',
        title: 'Passing Library',
        category: 'storybook',
        description: 'All quality gates and coverage thresholds satisfied.',
        metrics: [{ label: 'Lines', value: 94, threshold: 80 }],
        status: 'passing',
        primaryLabel: 'Inspect',
      },
      {
        id: 'status-warning',
        title: 'Warning Library',
        category: 'widgetbook',
        description: 'Coverage is within the warning margin below threshold.',
        metrics: [{ label: 'Lines', value: 72, threshold: 80 }],
        status: 'warning',
        primaryLabel: 'Inspect',
      },
      {
        id: 'status-failing',
        title: 'Failing Library',
        category: 'utils',
        description: 'Coverage dropped significantly below required gate.',
        metrics: [{ label: 'Lines', value: 48, threshold: 80 }],
        status: 'failing',
        primaryLabel: 'Debug',
      },
      {
        id: 'status-pending',
        title: 'Pending Library',
        category: 'data-access',
        description: 'Awaiting initial CI coverage measurement.',
        status: 'pending',
        primaryLabel: 'Queue Build',
      },
    ],
  },
};

/** 5. Disabled and Loading states. */
export const DisabledAndLoading: Story = {
  args: {
    title: 'Syncing Catalog',
    subtitle: 'Controls are disabled while catalog metadata refreshes.',
    loading: true,
    disabled: true,
    columns: 2,
    items: SAMPLE_ITEMS.slice(0, 2),
  },
};

/** 6. Error & Edge Cases: empty catalog state. */
export const ErrorAndEdgeCases: Story = {
  args: {
    title: 'Empty Catalog State',
    subtitle: 'Displayed when filters or backend return zero items.',
    items: [],
    emptyMessage: 'No packages match your active filter criteria.',
  },
};

/** 7. Custom Slots & Composition with 1-column layout and explicit categories. */
export const CustomSlotsAndComposition: Story = {
  args: {
    title: 'Single-Column Showcase List',
    subtitle: 'Explicit category chips with 1-column full-width cards.',
    columns: 1,
    categories: ['storybook', 'widgetbook', 'utils', 'data-access'],
    searchable: false,
    items: SAMPLE_ITEMS.slice(0, 2),
  },
};

/** Dark Theme verification story. */
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    title: 'Dark Theme Showcase Catalog',
    subtitle: 'Verified contrast and borders on dark surfaces.',
    columns: 2,
    items: SAMPLE_ITEMS.slice(0, 2),
  },
};
