import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicDataTableColumn } from '@mono-magic/atomic-design-interfaces';
import { MagicChip } from '../../atoms/chip/chip';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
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

/** Canonical 7-Category State Matrix stories for `MagicDataTable`. */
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
      <Stack spacing={0.5}>
        <Typography variant="caption" sx={{ fontWeight: 600 }}>
          Per-File Coverage Breakdown
        </Typography>
        {row.files.map((file: string) => (
          <Typography key={file} variant="body2" color="text.secondary">
            {file}
          </Typography>
        ))}
      </Stack>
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
    const coverageHeader = canvas.getByRole('button', { name: /Coverage/i });
    await userEvent.click(coverageHeader);
    await expect(canvas.getByText('libs/ui/fl-mat')).toBeTruthy();
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack spacing={3}>
      <MagicDataTable {...args} caption="Selectable + Expandable" selectable expandable />
      <MagicDataTable {...args} caption="Dense Compact Mode" dense paginated={false} rows={ROWS.slice(0, 3)} />
    </Stack>
  ),
};

export const SizesAndColors: Story = {
  render: (args) => (
    <Stack spacing={3}>
      <MagicDataTable
        {...args}
        caption="Small Secondary"
        size="sm"
        color="secondary"
        searchable={false}
        paginated={false}
        rows={ROWS.slice(0, 2)}
      />
      <MagicDataTable
        {...args}
        caption="Large Success"
        size="lg"
        color="success"
        searchable={false}
        paginated={false}
        rows={ROWS.slice(0, 2)}
      />
    </Stack>
  ),
};

export const DisabledAndLoading: Story = {
  args: {
    caption: 'Loading & Disabled Table',
    loading: true,
    disabled: true,
    rows: ROWS.slice(0, 3),
    paginated: false,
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
    caption: 'Rich Custom Cells & Toolbar Actions',
    rows: ROWS.slice(0, 3),
    paginated: false,
    toolbarActions: (
      <MagicChip
        chips={[{ label: '5 Packages' }]}
        color="secondary"
        variant="basic"
        size="sm"
      />
    ),
    renderCell: (row: CoverageRow, col: MagicDataTableColumn<CoverageRow>) => {
      if (col.id === 'coverage') {
        return (
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', justifyContent: 'flex-end' }}
          >
            <MagicProgressIndicator
              type="bar"
              mode="determinate"
              value={row.coverage}
              color="success"
              size="sm"
            />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {row.coverage}%
            </Typography>
          </Stack>
        );
      }
      if (col.id === 'status') {
        return (
          <MagicChip
            chips={[{ label: row.status }]}
            color="success"
            variant="basic"
            size="sm"
          />
        );
      }
      return String(row[col.id as keyof CoverageRow] ?? '');
    },
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  render: (args) => (
    <MagicMuiThemeProvider palette="cyan-orange">
      <MagicDataTable {...args} caption="Dark Theme Coverage Matrix" selectable />
    </MagicMuiThemeProvider>
  ),
};
