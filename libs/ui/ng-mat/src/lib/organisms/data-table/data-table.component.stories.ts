import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicDataTableColumn } from '@mono-magic/atomic-design-interfaces';
import { MagicDataTableComponent } from './data-table.component';

interface CoverageRow {
  id: string;
  project: string;
  language: string;
  coverage: number;
  status: string;
}

const COLUMNS: readonly MagicDataTableColumn<CoverageRow>[] = [
  { id: 'project', header: 'Project', accessorKey: 'project', sortable: true },
  { id: 'language', header: 'Language', accessorKey: 'language', sortable: true },
  {
    id: 'coverage',
    header: 'Coverage',
    accessorKey: 'coverage',
    align: 'right',
    sortable: true,
  },
  { id: 'status', header: 'Status', accessorKey: 'status', align: 'center' },
];

const ROWS: readonly CoverageRow[] = [
  { id: 'react-mui', project: 'libs/ui/react-mui', language: 'TypeScript', coverage: 92, status: 'Pass' },
  { id: 'ng-mat', project: 'libs/ui/ng-mat', language: 'TypeScript', coverage: 89, status: 'Pass' },
  { id: 'rn-paper', project: 'libs/ui/rn-paper', language: 'TypeScript', coverage: 86, status: 'Pass' },
  { id: 'fl-mat', project: 'libs/ui/fl-mat', language: 'Dart', coverage: 84, status: 'Pass' },
  { id: 'ts-core', project: 'libs/utils/ts-core', language: 'TypeScript', coverage: 96, status: 'Pass' },
];

/** Canonical 7-Category State Matrix stories for `MagicDataTableComponent`. */
const meta: Meta<MagicDataTableComponent<CoverageRow>> = {
  title: 'Organisms/DataTable',
  component: MagicDataTableComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    caption: 'Monorepo Coverage Matrix',
    columns: COLUMNS,
    rows: ROWS,
    searchable: true,
    searchPlaceholder: 'Filter projects...',
    paginated: true,
    pageSize: 4,
    selectable: false,
    expandable: true,
    dense: false,
    disabled: false,
    loading: false,
    color: 'primary',
    size: 'md',
    emptyMessage: 'No projects matched your filter.',
    sortChange: fn(),
    searchChange: fn(),
    pageChange: fn(),
    selectedRowKeysChange: fn(),
    expandedRowKeysChange: fn(),
    rowClick: fn(),
  },
  argTypes: {
    caption: { control: 'text', table: { category: 'Content' } },
    emptyMessage: { control: 'text', table: { category: 'Content' } },
    searchable: { control: 'boolean', table: { category: 'Behavior' } },
    paginated: { control: 'boolean', table: { category: 'Behavior' } },
    selectable: { control: 'boolean', table: { category: 'Behavior' } },
    expandable: { control: 'boolean', table: { category: 'Behavior' } },
    dense: { control: 'boolean', table: { category: 'Appearance' } },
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
  },
};

export default meta;
type Story = StoryObj<MagicDataTableComponent<CoverageRow>>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Monorepo Coverage Matrix')).toBeTruthy();
    const coverageBtn = canvas.getByRole('button', { name: /Coverage/i });
    await userEvent.click(coverageBtn);
    await expect(canvas.getByText('libs/ui/fl-mat')).toBeTruthy();
  },
};

export const Variants: Story = {
  args: {
    caption: 'Selectable + Dense Compact Mode',
    selectable: true,
    expandable: true,
    dense: true,
    paginated: false,
    rows: ROWS.slice(0, 3),
  },
};

export const SizesAndColors: Story = {
  args: {
    caption: 'Secondary Accent — Small Density',
    size: 'sm',
    color: 'secondary',
    searchable: false,
    paginated: false,
    rows: ROWS.slice(0, 3),
  },
};

export const DisabledAndLoading: Story = {
  args: {
    caption: 'Loading & Disabled Table',
    loading: true,
    disabled: true,
    paginated: false,
    rows: ROWS.slice(0, 3),
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    caption: 'Empty Dataset',
    rows: [],
    emptyMessage: 'No coverage records available for this workspace.',
    paginated: false,
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    caption: 'Expanded Row Drill-Down Preview',
    expandable: true,
    selectable: true,
    expandedRowKeys: ['react-mui'],
    paginated: false,
    rows: ROWS.slice(0, 3),
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    caption: 'Dark Theme Coverage Matrix',
    selectable: true,
    color: 'neutral',
  },
};
