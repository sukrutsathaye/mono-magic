import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import MagicTabs from './MagicTabs.vue';

const ITEMS = [
  { id: 'overview', label: 'Overview', content: 'Overview tab panel', badgeContent: 4 },
  { id: 'api', label: 'API', content: 'API reference panel', icon: 'code' },
  { id: 'disabled', label: 'Disabled', content: 'Locked', disabled: true },
];

const meta: Meta<typeof MagicTabs> = {
  title: 'Molecules/Tabs',
  component: MagicTabs,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    scrollable: { control: 'boolean' },
  },
  args: {
    items: ITEMS,
    defaultActiveTabId: 'overview',
    orientation: 'horizontal',
    color: 'primary',
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: /API/i }));
    await expect(canvas.getByText('API reference panel')).toBeTruthy();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicTabs },
    setup: () => ({ items: ITEMS }),
    template: `
      <div class="d-flex flex-column ga-6">
        <MagicTabs orientation="horizontal" :items="items" />
        <MagicTabs orientation="vertical" :items="items" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  args: { color: 'secondary', size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { scrollable: true },
};

export const DisabledAndLoading: Story = {
  args: {
    items: [{ id: 'a', label: 'Active' }, { id: 'b', label: 'Disabled', disabled: true }],
  },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [{ id: 'only', label: 'Single Tab', content: 'Only panel' }] },
};

export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicTabs },
    setup: () => ({ items: ITEMS.slice(0, 2) }),
    template: `
      <MagicTabs :items="items">
        <template #panel="{ item }">
          <div>Custom slot for <strong>{{ item.label }}</strong></div>
        </template>
      </MagicTabs>
    `,
  }),
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
