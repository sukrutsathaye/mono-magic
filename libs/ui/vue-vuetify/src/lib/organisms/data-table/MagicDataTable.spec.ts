import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicDataTable from './MagicDataTable.vue';

const COLUMNS = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true, width: 180 },
  { id: 'lines', header: 'Lines %', accessorKey: 'lines', align: 'right' as const, sortable: true, width: '120px' },
  { id: 'status', header: 'Status', align: 'center' as const, sortable: false },
];

const ROWS = [
  { id: '1', name: 'react-mui', lines: 96, status: 'passing' },
  { id: '2', name: 'ng-mat', lines: 96.4, status: 'passing' },
  { id: '3', name: 'vue-vuetify', lines: 93.3, status: null },
];

function mountTable(
  props: InstanceType<typeof MagicDataTable>['$props'],
  slots: Record<string, string> = {
    expanded: '<div data-testid="expanded-panel">Details</div>',
  },
) {
  return mount(MagicDataTable, {
    props,
    slots,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicDataTable', () => {
  it('renders columns/rows, sorts asc/desc for string and numeric columns, and invokes callbacks', async () => {
    const onSortChange = vi.fn();
    const wrapper = mountTable({
      id: 'dt-1',
      testId: 'magic-dt',
      columns: COLUMNS,
      rows: ROWS,
      searchable: true,
      selectable: true,
      expandable: true,
      paginated: true,
      pageSize: 2,
      striped: true,
      dense: true,
      stickyHeader: true,
      onSortChange,
    });

    expect(wrapper.find('[data-testid="magic-dt"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('react-mui');

    // Sort by name asc then desc
    const sortButtons = wrapper.findAll('th button');
    expect(sortButtons).toHaveLength(2);
    await sortButtons[0].trigger('click');
    expect(wrapper.emitted('sortChange')?.[0]).toEqual(['name', 'asc']);
    expect(onSortChange).toHaveBeenCalledWith('name', 'asc');
    expect(wrapper.text()).toContain('▲');

    await sortButtons[0].trigger('click');
    expect(wrapper.emitted('sortChange')?.[1]).toEqual(['name', 'desc']);
    expect(wrapper.text()).toContain('▼');

    // Numeric sort by lines asc and desc
    await sortButtons[1].trigger('click');
    expect(wrapper.emitted('sortChange')?.[2]).toEqual(['lines', 'asc']);
    await sortButtons[1].trigger('click');
    expect(wrapper.emitted('sortChange')?.[3]).toEqual(['lines', 'desc']);
  });

  it('filters via search bar, paginates, selects/deselects, expands/collapses, and emits rowClick', async () => {
    const onSearchChange = vi.fn();
    const onPageChange = vi.fn();
    const onSelectedRowKeysChange = vi.fn();
    const onExpandedRowKeysChange = vi.fn();
    const onRowClick = vi.fn();

    const wrapper = mountTable(
      {
        columns: COLUMNS,
        rows: ROWS,
        searchable: true,
        selectable: true,
        expandable: true,
        paginated: true,
        pageSize: 2,
        totalItems: 3,
        onSearchChange,
        onPageChange,
        onSelectedRowKeysChange,
        onExpandedRowKeysChange,
        onRowClick,
      },
      {
        toolbar: '<span data-testid="custom-toolbar">Toolbar</span>',
        expanded: '<div data-testid="expanded-panel">Details</div>',
      },
    );

    expect(wrapper.find('[data-testid="custom-toolbar"]').exists()).toBe(true);

    // Expand then collapse row 1
    const expandBtn = wrapper.find('[aria-label="Expand row 1"]');
    await expandBtn.trigger('click');
    expect(wrapper.find('[data-testid="expanded-panel"]').exists()).toBe(true);
    expect(onExpandedRowKeysChange).toHaveBeenCalledWith(['1']);
    await expandBtn.trigger('click');
    expect(wrapper.find('[data-testid="expanded-panel"]').exists()).toBe(false);
    expect(onExpandedRowKeysChange).toHaveBeenCalledWith([]);

    // Select then deselect row 1 via MagicCheckBox
    const checkboxes = wrapper.findAllComponents({ name: 'MagicCheckBox' });
    checkboxes[0].vm.$emit('update:checked', true);
    await wrapper.vm.$nextTick();
    expect(onSelectedRowKeysChange).toHaveBeenCalledWith(['1']);
    expect(wrapper.emitted('selectedRowKeysChange')?.[0]).toEqual([['1']]);

    checkboxes[0].vm.$emit('update:checked', false);
    await wrapper.vm.$nextTick();
    expect(onSelectedRowKeysChange).toHaveBeenCalledWith([]);

    // Click row body
    await wrapper.find('tbody tr').trigger('click');
    expect(onRowClick).toHaveBeenCalledWith(ROWS[0], 0);
    expect(wrapper.emitted('rowClick')?.[0]).toEqual([ROWS[0], 0]);

    // Paginate via MagicPagination
    const pagination = wrapper.findComponent({ name: 'MagicPagination' });
    pagination.vm.$emit('pageChange', 2);
    await wrapper.vm.$nextTick();
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(wrapper.emitted('pageChange')?.[0]).toEqual([2]);

    // Filter via MagicSearchBar update:query and search
    const searchBar = wrapper.findComponent({ name: 'MagicSearchBar' });
    searchBar.vm.$emit('update:query', 'vue');
    await wrapper.vm.$nextTick();
    expect(onSearchChange).toHaveBeenCalledWith('vue');
    expect(wrapper.text()).toContain('vue-vuetify');
    expect(wrapper.text()).not.toContain('react-mui');

    searchBar.vm.$emit('search', '');
    await wrapper.vm.$nextTick();
    expect(onSearchChange).toHaveBeenCalledWith('');
  });

  it('supports custom rowKey, fallback index keys, reactive prop watchers, and empty/loading states', async () => {
    const wrapper = mountTable({
      columns: [
        { id: 'title', header: 'Title', sortable: true },
      ],
      rows: [{ title: 'Alpha' }, { title: 'Beta' }],
      rowKey: (row, idx) => `custom-${idx}-${String(row['title'])}`,
      sortBy: 'title',
      sortDirection: 'asc',
      searchQuery: '',
      page: 1,
      selectedRowKeys: [],
      expandedRowKeys: [],
    });

    await wrapper.setProps({
      searchQuery: 'Beta',
      sortBy: 'title',
      sortDirection: 'desc',
      page: 1,
      selectedRowKeys: ['custom-1-Beta'],
      expandedRowKeys: ['custom-1-Beta'],
    });
    expect(wrapper.text()).toContain('Beta');
    expect(wrapper.text()).not.toContain('Alpha');

    // Without rowKey and without id field (falls back to index)
    const fallbackWrapper = mountTable({
      columns: [{ id: 'title', header: 'Title' }],
      rows: [{ title: 'NoId' }],
    });
    expect(fallbackWrapper.text()).toContain('NoId');

    // Empty + loading state
    const emptyWrapper = mountTable({
      columns: COLUMNS,
      rows: [],
      emptyMessage: 'Nothing here',
      loading: true,
    });
    expect(emptyWrapper.text()).toContain('Nothing here');
  });
});
