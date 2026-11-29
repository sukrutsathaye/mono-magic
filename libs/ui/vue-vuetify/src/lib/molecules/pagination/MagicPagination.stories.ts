import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicPagination from './MagicPagination.vue';

const meta: Meta<typeof MagicPagination> = {
  title: 'Molecules/Pagination',
  component: MagicPagination,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    variant: { control: 'select', options: ['text', 'outlined', 'filled'] },
    shape: { control: 'select', options: ['rounded', 'circular'] },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'] },
    disabled: { control: 'boolean' },
  },
  args: {
    totalItems: 100,
    pageSize: 10,
    page: 2,
    showTotalCount: true,
    showFirstLast: true,
    variant: 'outlined',
    onPageChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Goto Page 3' }));
    await expect(args.onPageChange).toHaveBeenCalledWith(3);
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicPagination },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicPagination :total-items="50" variant="text" />
        <MagicPagination :total-items="50" variant="outlined" />
        <MagicPagination :total-items="50" variant="filled" shape="circular" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  args: { color: 'secondary', size: 'sm' },
};

export const InteractiveStates: Story = {
  args: { showPageSizeSelector: true },
};

export const DisabledAndLoading: Story = {
  args: { disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { totalItems: 0 },
};

export const CustomSlotsAndComposition: Story = {
  args: { showFirstLast: true, showPageSizeSelector: true, showTotalCount: true },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
