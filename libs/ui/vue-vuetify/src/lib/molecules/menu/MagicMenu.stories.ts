import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, within } from 'storybook/test';
import MagicMenu from './MagicMenu.vue';

const SAMPLE_ITEMS = [
  { id: 'edit', label: 'Edit', icon: 'edit' },
  { id: 'duplicate', label: 'Duplicate', icon: 'content_copy' },
  { id: 'archive', label: 'Archive', icon: 'archive', disabled: true },
];

const meta: Meta<typeof MagicMenu> = {
  title: 'Molecules/Menu',
  component: MagicMenu,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    triggerType: { control: 'select', options: ['button', 'icon'] },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    disabled: { control: 'boolean' },
  },
  args: {
    triggerLabel: 'Actions',
    items: SAMPLE_ITEMS,
    color: 'primary',
    size: 'md',
    onItemClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Actions' })).toBeTruthy();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicMenu },
    setup: () => ({ items: SAMPLE_ITEMS }),
    template: `
      <div class="d-flex ga-4 align-center">
        <MagicMenu trigger-label="Button Menu" trigger-type="button" :items="items" />
        <MagicMenu trigger-label="Icon Menu" trigger-type="icon" trigger-icon="more_vert" :items="items" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicMenu },
    setup: () => ({ items: SAMPLE_ITEMS }),
    template: `
      <div class="d-flex ga-3 align-center">
        <MagicMenu trigger-label="Small" size="sm" color="secondary" :items="items" />
        <MagicMenu trigger-label="Large" size="lg" color="tertiary" :items="items" />
      </div>
    `,
  }),
};

export const InteractiveStates: Story = {};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    triggerLabel: 'Disabled Menu',
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    items: [],
    triggerLabel: 'Empty Menu',
  },
};

export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicMenu },
    setup: () => ({ items: SAMPLE_ITEMS }),
    template: `
      <MagicMenu :items="items">
        <template #trigger="{ activatorProps }">
          <button type="button" v-bind="activatorProps">Custom Trigger</button>
        </template>
      </MagicMenu>
    `,
  }),
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
