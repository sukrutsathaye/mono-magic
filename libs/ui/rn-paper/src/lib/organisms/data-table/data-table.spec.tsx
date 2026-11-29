import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Text } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MagicDataTableColumn } from '@mono-magic/atomic-design-interfaces';
import { MagicPaperProvider } from '../../theme/paper-theme';
import { MagicDataTable } from './data-table';

interface ProjectRow {
  id: string;
  name: string;
  language: string;
  coverage: number;
}

const COLUMNS: readonly MagicDataTableColumn<ProjectRow>[] = [
  { id: 'name', header: 'Project', accessorKey: 'name', sortable: true },
  { id: 'language', header: 'Language', accessorKey: 'language', sortable: true },
  {
    id: 'coverage',
    header: 'Coverage',
    accessorKey: 'coverage',
    align: 'right',
    sortable: true,
  },
];

const ROWS: readonly ProjectRow[] = [
  { id: 'react-mui', name: 'react-mui', language: 'TypeScript', coverage: 92 },
  { id: 'fl-mat', name: 'fl-mat', language: 'Dart', coverage: 84 },
  { id: 'ng-mat', name: 'ng-mat', language: 'TypeScript', coverage: 89 },
  { id: 'rn-paper', name: 'rn-paper', language: 'TypeScript', coverage: 86 },
];

function renderWithPaper(ui: React.ReactElement) {
  return render(<MagicPaperProvider palette="azure-blue">{ui}</MagicPaperProvider>);
}

describe('MagicDataTable (rn-paper)', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders caption, headers, and row cells', () => {
    renderWithPaper(
      <MagicDataTable
        testId="rn-table"
        caption="Package Coverage"
        columns={COLUMNS}
        rows={ROWS}
      />,
    );

    expect(screen.getByTestId('rn-table')).toBeTruthy();
    expect(screen.getByText('Package Coverage')).toBeTruthy();
    expect(screen.getByText('Project')).toBeTruthy();
    expect(screen.getByText('react-mui')).toBeTruthy();
    expect(screen.getByText('Dart')).toBeTruthy();
  });

  it('toggles sort direction on sortable header press', () => {
    const onSortChange = vi.fn();
    renderWithPaper(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS}
        onSortChange={onSortChange}
      />,
    );

    const coverageHeader = screen.getByText('Coverage');
    fireEvent.click(coverageHeader);
    expect(onSortChange).toHaveBeenCalledWith('coverage', 'asc');

    fireEvent.click(coverageHeader);
    expect(onSortChange).toHaveBeenCalledWith('coverage', 'desc');
  });

  it('filters rows via integrated MagicSearchBar and shows emptyMessage', () => {
    const onSearchChange = vi.fn();
    renderWithPaper(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS}
        searchable
        searchPlaceholder="Filter packages..."
        emptyMessage="No matching packages."
        onSearchChange={onSearchChange}
      />,
    );

    const input = screen.getByPlaceholderText('Filter packages...');
    fireEvent.change(input, { target: { value: 'Dart' } });
    expect(onSearchChange).toHaveBeenCalledWith('Dart');
    expect(screen.getByText('fl-mat')).toBeTruthy();
    expect(screen.queryByText('react-mui')).toBeNull();

    fireEvent.change(input, { target: { value: 'unknown' } });
    expect(screen.getByText('No matching packages.')).toBeTruthy();
  });

  it('expands row detail panels via renderExpandedRow', () => {
    const onExpandedRowKeysChange = vi.fn();
    renderWithPaper(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS.slice(0, 2)}
        expandable
        onExpandedRowKeysChange={onExpandedRowKeysChange}
        renderExpandedRow={(row) => <Text>Details for {row.name}</Text>}
      />,
    );

    const expandBtns = screen.getAllByRole('button', { name: 'Expand row' });
    fireEvent.click(expandBtns[0]);
    expect(onExpandedRowKeysChange).toHaveBeenCalledWith(['react-mui']);
    expect(screen.getByText('Details for react-mui')).toBeTruthy();
  });

  it('paginates rows and renders range label', () => {
    renderWithPaper(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS}
        paginated
        pageSize={2}
      />,
    );

    expect(screen.getByText('react-mui')).toBeTruthy();
    expect(screen.getByText('fl-mat')).toBeTruthy();
    expect(screen.queryByText('ng-mat')).toBeNull();
    expect(screen.getByText('1-2 of 4')).toBeTruthy();
  });

  it('supports custom renderCell, loading, and onRowClick', () => {
    const onRowClick = vi.fn();
    renderWithPaper(
      <MagicDataTable
        testId="custom-rn-table"
        columns={COLUMNS}
        rows={ROWS.slice(0, 1)}
        loading
        onRowClick={onRowClick}
        renderCell={(row, col) => (
          <Text>
            {col.id === 'coverage'
              ? `${row.coverage}%`
              : String(row[col.id as keyof ProjectRow])}
          </Text>
        )}
      />,
    );

    expect(screen.getByText('92%')).toBeTruthy();
    fireEvent.click(screen.getByText('92%'));
    expect(onRowClick).toHaveBeenCalledWith(ROWS[0], 0);
  });
});
