import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import MagicAccordion from './MagicAccordion.vue';

const ITEMS = [
  { id: 'overview', title: 'Architecture', summary: 'Atomic Design', content: 'Follows bottom-up tiers.', expanded: true },
  { id: 'testing', title: 'Testing', summary: 'Vitest + Playwright', content: '80% coverage + visual baselines.' },
  { id: 'locked', title: 'Archived', content: 'Disabled panel.', disabled: true },
];

const meta: Meta<typeof MagicAccordion> = {
  title: 'Molecules/Accordion',
  component: MagicAccordion,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['outlined', 'raised'] },
    multiple: { control: 'boolean' },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
  },
  args: {
    items: ITEMS,
    appearance: 'outlined',
    multiple: false,
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Testing'));
    await expect(canvas.getByText('80% coverage + visual baselines.')).toBeTruthy();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicAccordion },
    setup: () => ({ items: ITEMS }),
    template: `
      <div class="d-flex flex-column ga-4">
        <MagicAccordion appearance="outlined" :items="items" />
        <MagicAccordion appearance="raised" :items="items" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  args: { size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { multiple: true, defaultExpandedIds: ['overview', 'testing'] },
};

export const DisabledAndLoading: Story = {
  args: {
    items: [{ id: 'd', title: 'Disabled Panel', content: 'Locked', disabled: true }],
  },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [] },
};

export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicAccordion },
    setup: () => ({ items: ITEMS.slice(0, 2) }),
    template: `
      <MagicAccordion :items="items">
        <template #panel="{ item }">
          <strong>Custom Slot:</strong> {{ item.content }}
        </template>
      </MagicAccordion>
    `,
  }),
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
