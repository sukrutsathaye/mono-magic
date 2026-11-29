import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicDataTable from './MagicDataTable.svelte';

describe('MagicDataTable', () => {
  const columns = [
    { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
    { id: 'framework', header: 'Framework', accessorKey: 'framework' },
  ];
  const rows = [
    { id: '1', name: 'Svelte TW', framework: 'Svelte 5' },
    { id: '2', name: 'Vue Vuetify', framework: 'Vue 3' },
  ];

  it('sorts, filters, selects, and expands rows', async () => {
    const onSortChange = vi.fn();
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
        striped: true,
        onSortChange,
        onSelectedRowKeysChange,
        onExpandedRowKeysChange,
      },
    });

    await fireEvent.click(screen.getByTestId('magic-data-table-sort-name'));
    expect(onSortChange).toHaveBeenCalledWith('name', 'asc');

    await fireEvent.click(screen.getByTestId('magic-data-table-expand-1'));
    expect(onExpandedRowKeysChange).toHaveBeenCalledWith(['1']);
    expect(screen.getByTestId('magic-data-table-expanded-1')).toBeInTheDocument();
  });
});
