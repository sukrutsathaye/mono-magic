import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import MagicDataTable from './MagicDataTable.vue';

const COLUMNS = [
  { id: 'project', header: 'Project', accessorKey: 'project', sortable: true },
  { id: 'domain', header: 'Domain', accessorKey: 'domain', sortable: true },
  { id: 'lines', header: 'Lines %', accessorKey: 'lines', align: 'right' as const, sortable: true },
];

const ROWS = [
  { id: 'react-mui', project: 'react-mui', domain: 'ui', lines: 96.0 },
  { id: 'ng-mat', project: 'ng-mat', domain: 'ui', lines: 96.4 },
  { id: 'vue-vuetify', project: 'vue-vuetify', domain: 'ui', lines: 93.3 },
];

const meta: Meta<typeof MagicDataTable> = {
  title: 'Organisms/DataTable',
  component: MagicDataTable,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    searchable: { control: 'boolean' },
    paginated: { control: 'boolean' },
    selectable: { control: 'boolean' },
    expandable: { control: 'boolean' },
    loading: { control: 'boolean' },
    dense: { control: 'boolean' },
  },
  args: {
    columns: COLUMNS,
    rows: ROWS,
    searchable: true,
    paginated: true,
    pageSize: 5,
    selectable: true,
    expandable: true,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Project/i }));
    await expect(canvas.getByText('react-mui')).toBeTruthy();
  },
};

export const Variants: Story = {
  args: { dense: true, striped: true },
};

export const SizesAndColors: Story = {
  args: { selectable: false, expandable: false },
};

export const InteractiveStates: Story = {
  args: { expandedRowKeys: ['react-mui'] },
};

export const DisabledAndLoading: Story = {
  args: { loading: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { rows: [], emptyMessage: 'No coverage records found.' },
};

export const CustomSlotsAndComposition: Story = {
  args: { dense: true },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
