import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicDialog from './MagicDialog.vue';

const meta: Meta<typeof MagicDialog> = {
  title: 'Molecules/Dialog',
  component: MagicDialog,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg', 'fullscreen'] },
    dismissible: { control: 'boolean' },
    scrollable: { control: 'boolean' },
  },
  args: {
    title: 'Confirm Action',
    subtitle: 'Review details before proceeding',
    content: 'This dialog composes VDialog and MagicButton.',
    size: 'md',
    open: false,
    actions: [
      { id: 'cancel', label: 'Cancel', variant: 'text', color: 'neutral' },
      { id: 'confirm', label: 'Confirm', variant: 'filled', color: 'primary' },
    ],
  },
  render: (args) => ({
    components: { MagicDialog, MagicButton },
    setup: () => {
      const open = ref(Boolean(args.open));
      return { args, open };
    },
    template: `
      <div>
        <MagicButton label="Open Dialog" @click="open = true" />
        <MagicDialog v-bind="args" v-model:open="open" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open Dialog' }));
    await expect(document.body.textContent).toContain('Confirm Action');
  },
};

export const Variants: Story = {
  args: { size: 'sm' },
};

export const SizesAndColors: Story = {
  args: { size: 'lg' },
};

export const InteractiveStates: Story = {};

export const DisabledAndLoading: Story = {
  args: {
    dismissible: false,
    actions: [{ id: 'wait', label: 'Saving...', disabled: true }],
  },
};

export const ErrorAndEdgeCases: Story = {
  args: { scrollable: true, title: 'Scrollable Terms' },
};

export const CustomSlotsAndComposition: Story = {
  args: { title: 'Custom Slot Dialog', content: 'Projected body slot' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
