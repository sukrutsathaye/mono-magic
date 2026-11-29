import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicDataTable from './MagicDataTable.svelte';

const COLUMNS = [
  { id: 'name', header: 'Library', accessorKey: 'name', sortable: true },
  { id: 'framework', header: 'Framework', accessorKey: 'framework', sortable: true },
  { id: 'coverage', header: 'Coverage', accessorKey: 'coverage', align: 'right' as const },
];

const ROWS = [
  { id: 'react', name: 'react-mui', framework: 'React 19', coverage: '94%' },
  { id: 'svelte', name: 'svelte-tw', framework: 'Svelte 5', coverage: '97%' },
  { id: 'vue', name: 'vue-vuetify', framework: 'Vue 3', coverage: '93%' },
];

const meta: Meta<typeof MagicDataTable> = {
  title: 'Organisms/DataTable',
  component: MagicDataTable,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    dense: { control: 'boolean', table: { category: 'Layout' } },
    striped: { control: 'boolean', table: { category: 'Appearance' } },
    searchable: { control: 'boolean', table: { category: 'Features' } },
    paginated: { control: 'boolean', table: { category: 'Features' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    columns: COLUMNS,
    rows: ROWS,
    searchable: true,
    selectable: true,
    expandable: true,
    paginated: true,
    striped: true,
    onSortChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-data-table-sort-name'));
    await expect(args.onSortChange).toHaveBeenCalledWith('name', 'asc');
  },
};

export const Variants: Story = {
  args: { dense: true, striped: false },
};

export const SizesAndColors: Story = {
  args: { size: 'lg', color: 'secondary' },
};

export const InteractiveStates: Story = {
  args: { selectedRowKeys: ['svelte'], expandedRowKeys: ['svelte'] },
};

export const DisabledAndLoading: Story = {
  args: { loading: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { rows: [], emptyMessage: 'No libraries found.' },
};

export const CustomSlotsAndComposition: Story = {
  args: { stickyHeader: true },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
