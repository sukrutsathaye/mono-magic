import { View } from 'react-native';
import { Text } from 'react-native-paper';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicDataTableColumn } from '@mono-magic/atomic-design-interfaces';
import { MagicPaperProvider } from '../../theme/paper-theme';
import { MagicDataTable, type MagicDataTableProps } from './data-table';

interface CoverageRow {
  id: string;
  project: string;
  language: string;
  coverage: number;
  status: string;
  files: readonly string[];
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
  {
    id: 'react-mui',
    project: 'libs/ui/react-mui',
    language: 'TypeScript',
    coverage: 92,
    status: 'Pass',
    files: ['data-table.tsx (94%)', 'navbar.tsx (91%)'],
  },
  {
    id: 'ng-mat',
    project: 'libs/ui/ng-mat',
    language: 'TypeScript',
    coverage: 89,
    status: 'Pass',
    files: ['data-table.component.ts (90%)', 'navbar.component.ts (88%)'],
  },
  {
    id: 'rn-paper',
    project: 'libs/ui/rn-paper',
    language: 'TypeScript',
    coverage: 86,
    status: 'Pass',
    files: ['data-table.tsx (87%)', 'navbar.tsx (85%)'],
  },
  {
    id: 'fl-mat',
    project: 'libs/ui/fl-mat',
    language: 'Dart',
    coverage: 84,
    status: 'Pass',
    files: ['magic_data_table.dart (85%)', 'magic_navbar.dart (83%)'],
  },
  {
    id: 'ts-core',
    project: 'libs/utils/ts-core',
    language: 'TypeScript',
    coverage: 96,
    status: 'Pass',
    files: ['result.ts (98%)', 'guards.ts (94%)'],
  },
];

function CoverageDataTable(props: MagicDataTableProps<CoverageRow>) {
  return <MagicDataTable<CoverageRow> {...props} />;
}

/** Canonical 7-Category State Matrix stories for `MagicDataTable` (`rn-paper`). */
const meta: Meta<typeof CoverageDataTable> = {
  title: 'Organisms/DataTable',
  component: CoverageDataTable,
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
    onSortChange: fn(),
    onSearchChange: fn(),
    onPageChange: fn(),
    onSelectedRowKeysChange: fn(),
    onExpandedRowKeysChange: fn(),
    onRowClick: fn(),
    renderExpandedRow: (row: CoverageRow) => (
      <View style={{ gap: 4 }}>
        <Text style={{ fontWeight: '700', fontSize: 12 }}>
          Per-File Coverage Breakdown
        </Text>
        {row.files.map((file: string) => (
          <Text key={file} style={{ fontSize: 12 }}>
            {file}
          </Text>
        ))}
      </View>
    ),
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
type Story = StoryObj<MagicDataTableProps<CoverageRow>>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Monorepo Coverage Matrix')).toBeTruthy();
    const coverageHeader = canvas.getByText('Coverage');
    await userEvent.click(coverageHeader);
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
    caption: 'Custom Cells & Expanded Row Preview',
    expandable: true,
    expandedRowKeys: ['react-mui'],
    paginated: false,
    rows: ROWS.slice(0, 3),
    renderCell: (row: CoverageRow, col: MagicDataTableColumn<CoverageRow>) => (
      <Text style={{ fontWeight: col.id === 'coverage' ? '700' : '400' }}>
        {col.id === 'coverage'
          ? `${row.coverage}%`
          : String(row[col.id as keyof CoverageRow] ?? '')}
      </Text>
    ),
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  render: (args) => (
    <MagicPaperProvider palette="dark-theme">
      <MagicDataTable {...args} caption="Dark Theme Coverage Matrix" selectable />
    </MagicPaperProvider>
  ),
};
