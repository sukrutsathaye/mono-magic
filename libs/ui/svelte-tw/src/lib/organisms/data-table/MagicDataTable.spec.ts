import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicDataTable from './MagicDataTable.svelte';

describe('MagicDataTable', () => {
  const columns = [
    { id: 'name', header: 'Name', accessorKey: 'name', sortable: true, width: 180 },
    { id: 'framework', header: 'Framework', align: 'center' as const, width: '140px' },
    { id: 'coverage', header: 'Coverage', accessorKey: 'coverage', align: 'right' as const, sortable: true },
  ];
  const rows = [
    { id: '1', name: 'Svelte TW', framework: 'Svelte 5', coverage: 92 },
    { id: '2', name: 'Vue Vuetify', framework: 'Vue 3', coverage: 94 },
    { id: '3', name: 'React MUI', framework: null, coverage: 96 },
  ];

  it('sorts asc/desc, filters via search bar, selects/deselects, expands/collapses, and paginates', async () => {
    const onSortChange = vi.fn();
    const onSearchChange = vi.fn();
    const onPageChange = vi.fn();
    const onSelectedRowKeysChange = vi.fn();
    const onExpandedRowKeysChange = vi.fn();

    render(MagicDataTable, {
      props: {
        columns,
        rows,
        searchable: true,
        selectable: true,
        expandable: true,
        paginated: true,
        pageSize: 2,
        striped: true,
        dense: true,
        stickyHeader: true,
        loading: true,
        onSortChange,
        onSearchChange,
        onPageChange,
        onSelectedRowKeysChange,
        onExpandedRowKeysChange,
      },
    });

    // Sort asc then desc
    const sortBtn = screen.getByTestId('magic-data-table-sort-name');
    await fireEvent.click(sortBtn);
    expect(onSortChange).toHaveBeenCalledWith('name', 'asc');
    await fireEvent.click(sortBtn);
    expect(onSortChange).toHaveBeenCalledWith('name', 'desc');

    // Expand then collapse row 2 (visible on page 1 when sorted desc)
    const expandBtn = screen.getByTestId('magic-data-table-expand-2');
    await fireEvent.click(expandBtn);
    expect(onExpandedRowKeysChange).toHaveBeenCalledWith(['2']);
    expect(screen.getByTestId('magic-data-table-expanded-2')).toBeInTheDocument();
    await fireEvent.click(expandBtn);
    expect(onExpandedRowKeysChange).toHaveBeenCalledWith([]);
    expect(screen.queryByTestId('magic-data-table-expanded-2')).not.toBeInTheDocument();

    // Select then deselect row 2
    const checkbox = screen.getByLabelText('Select row 2');
    await fireEvent.click(checkbox);
    expect(onSelectedRowKeysChange).toHaveBeenCalledWith(['2']);
    await fireEvent.click(checkbox);
    expect(onSelectedRowKeysChange).toHaveBeenCalledWith([]);

    // Paginate to page 2
    const nextBtn = screen.getByTestId('magic-data-table-pagination-next');
    await fireEvent.click(nextBtn);
    expect(onPageChange).toHaveBeenCalledWith(2);

    // Search filter via MagicSearchBar
    const searchInput = screen.getByPlaceholderText('Filter rows...');
    await fireEvent.input(searchInput, { target: { value: 'Vue' } });
    expect(onSearchChange).toHaveBeenCalledWith('Vue');
    const searchForm = searchInput.closest('form');
    if (searchForm) {
      await fireEvent.submit(searchForm);
      expect(onSearchChange).toHaveBeenCalledWith('Vue');
    }
  });

  it('supports custom rowKey, fallback index key, and empty state message', () => {
    render(MagicDataTable, {
      props: {
        testId: 'custom-dt',
        columns: [{ id: 'title', header: 'Title' }],
        rows: [{ title: 'Alpha' }],
        rowKey: (_row, idx) => `rk-${idx}`,
      },
    });
    expect(screen.getByTestId('custom-dt-row-rk-0')).toBeInTheDocument();

    render(MagicDataTable, {
      props: {
        testId: 'noid-dt',
        columns: [{ id: 'title', header: 'Title' }],
        rows: [{ title: 'NoId' }],
      },
    });
    expect(screen.getByTestId('noid-dt-row-0')).toBeInTheDocument();

    render(MagicDataTable, {
      props: {
        testId: 'empty-dt',
        columns,
        rows: [],
        selectable: true,
        expandable: true,
        emptyMessage: 'Nothing to show',
      },
    });
    expect(screen.getByTestId('empty-dt-empty')).toHaveTextContent('Nothing to show');
  });
});
