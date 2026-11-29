import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MagicDataTableColumn } from '@mono-magic/atomic-design-interfaces';
import { MagicDataTable } from './data-table';

interface ProjectRow {
  id: string;
  name: string;
  coverage: number;
  language: string;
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
  { id: 'react-mui', name: 'react-mui', coverage: 92, language: 'TypeScript' },
  { id: 'fl-mat', name: 'fl-mat', coverage: 86, language: 'Dart' },
  { id: 'ng-mat', name: 'ng-mat', coverage: 89, language: 'TypeScript' },
  { id: 'rn-paper', name: 'rn-paper', coverage: 84, language: 'TypeScript' },
];

describe('MagicDataTable (react-mui)', () => {
  it('renders caption, column headers, and row cells', () => {
    render(
      <MagicDataTable
        testId="coverage-table"
        caption="Package Coverage"
        columns={COLUMNS}
        rows={ROWS}
      />,
    );

    expect(screen.getByTestId('coverage-table')).toBeTruthy();
    expect(screen.getByText('Package Coverage')).toBeTruthy();
    expect(screen.getByText('Project')).toBeTruthy();
    expect(screen.getByText('react-mui')).toBeTruthy();
    expect(screen.getByText('Dart')).toBeTruthy();
  });

  it('sorts rows ascending and descending on sortable header click', () => {
    const onSortChange = vi.fn();
    render(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS}
        onSortChange={onSortChange}
      />,
    );

    const coverageBtn = screen.getByRole('button', { name: /Coverage/i });
    fireEvent.click(coverageBtn);
    expect(onSortChange).toHaveBeenCalledWith('coverage', 'asc');

    const bodyRowsAsc = screen.getAllByRole('row').slice(1);
    expect(within(bodyRowsAsc[0]).getByText('rn-paper')).toBeTruthy();

    fireEvent.click(coverageBtn);
    expect(onSortChange).toHaveBeenCalledWith('coverage', 'desc');
    const bodyRowsDesc = screen.getAllByRole('row').slice(1);
    expect(within(bodyRowsDesc[0]).getByText('react-mui')).toBeTruthy();
  });

  it('filters rows via integrated MagicSearchBar and displays emptyMessage', () => {
    const onSearchChange = vi.fn();
    render(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS}
        searchable
        searchPlaceholder="Search packages..."
        emptyMessage="No packages matched."
        onSearchChange={onSearchChange}
      />,
    );

    const input = screen.getByPlaceholderText('Search packages...');
    fireEvent.change(input, { target: { value: 'Dart' } });
    expect(onSearchChange).toHaveBeenCalledWith('Dart');
    expect(screen.getByText('fl-mat')).toBeTruthy();
    expect(screen.queryByText('react-mui')).toBeNull();

    fireEvent.change(input, { target: { value: 'nonexistent' } });
    expect(screen.getByText('No packages matched.')).toBeTruthy();
  });

  it('paginates rows and invokes onPageChange', () => {
    const onPageChange = vi.fn();
    render(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS}
        paginated
        pageSize={2}
        onPageChange={onPageChange}
      />,
    );

    expect(screen.getByText('react-mui')).toBeTruthy();
    expect(screen.getByText('fl-mat')).toBeTruthy();
    expect(screen.queryByText('ng-mat')).toBeNull();

    const page2Btn = screen.getByRole('button', { name: 'Go to page 2' });
    fireEvent.click(page2Btn);
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(screen.getByText('ng-mat')).toBeTruthy();
  });

  it('supports row selection and select-all toggle', () => {
    const onSelectedRowKeysChange = vi.fn();
    render(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS}
        selectable
        onSelectedRowKeysChange={onSelectedRowKeysChange}
      />,
    );

    const selectRow = screen.getByLabelText('Select row react-mui');
    fireEvent.click(selectRow);
    expect(onSelectedRowKeysChange).toHaveBeenLastCalledWith(['react-mui']);

    const selectAll = screen.getByLabelText('Select all visible rows');
    fireEvent.click(selectAll);
    expect(onSelectedRowKeysChange).toHaveBeenLastCalledWith([
      'react-mui',
      'fl-mat',
      'ng-mat',
      'rn-paper',
    ]);
  });

  it('expands and collapses detail panels via renderExpandedRow', () => {
    const onExpandedRowKeysChange = vi.fn();
    render(
      <MagicDataTable
        columns={COLUMNS}
        rows={ROWS.slice(0, 2)}
        expandable
        onExpandedRowKeysChange={onExpandedRowKeysChange}
        renderExpandedRow={(row) => (
          <div>File drill-down for {row.name}</div>
        )}
      />,
    );

    const expandButtons = screen.getAllByRole('button', { name: 'Expand row' });
    fireEvent.click(expandButtons[0]);
    expect(onExpandedRowKeysChange).toHaveBeenCalledWith(['react-mui']);
    expect(screen.getByText('File drill-down for react-mui')).toBeTruthy();
  });

  it('supports custom renderCell, onRowClick, loading, and disabled states', () => {
    const onRowClick = vi.fn();
    render(
      <MagicDataTable
        testId="custom-table"
        columns={COLUMNS}
        rows={ROWS.slice(0, 1)}
        loading
        onRowClick={onRowClick}
        renderCell={(row, col) =>
          col.id === 'coverage' ? `${row.coverage}%` : row[col.id as keyof ProjectRow]
        }
      />,
    );

    expect(screen.getByTestId('custom-table').getAttribute('aria-busy')).toBe('true');
    expect(screen.getByText('92%')).toBeTruthy();
    fireEvent.click(screen.getByText('92%'));
    expect(onRowClick).toHaveBeenCalledWith(ROWS[0], 0);
  });
});
