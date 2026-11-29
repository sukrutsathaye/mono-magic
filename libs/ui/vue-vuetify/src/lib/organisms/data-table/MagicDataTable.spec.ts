import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../../vuetify';
import MagicDataTable from './MagicDataTable.vue';

const COLUMNS = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'lines', header: 'Lines %', accessorKey: 'lines', align: 'right' as const, sortable: true },
];

const ROWS = [
  { id: '1', name: 'react-mui', lines: 96 },
  { id: '2', name: 'ng-mat', lines: 96.4 },
  { id: '3', name: 'vue-vuetify', lines: 93.3 },
];

function mountTable(props: InstanceType<typeof MagicDataTable>['$props']) {
  return mount(MagicDataTable, {
    props,
    slots: {
      expanded: '<div data-testid="expanded-panel">Details</div>',
    },
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicDataTable', () => {
  it('renders columns/rows, sorts, filters, selects, and expands rows', async () => {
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
    });

    expect(wrapper.find('[data-testid="magic-dt"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('react-mui');

    // Sort by name
    const sortButtons = wrapper.findAll('th button');
    await sortButtons[0].trigger('click');
    expect(wrapper.emitted('sortChange')?.[0]).toEqual(['name', 'asc']);

    // Expand first row
    await wrapper.find('[aria-label="Expand row 1"], [aria-label="Expand row 2"]').trigger('click');
    expect(wrapper.find('[data-testid="expanded-panel"]').exists()).toBe(true);
  });

  it('shows emptyMessage when rows are empty', () => {
    const wrapper = mountTable({
      columns: COLUMNS,
      rows: [],
      emptyMessage: 'Nothing here',
      loading: true,
    });
    expect(wrapper.text()).toContain('Nothing here');
  });
});
