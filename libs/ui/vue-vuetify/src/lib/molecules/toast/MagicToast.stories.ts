import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicToast from './MagicToast.vue';

const meta: Meta<typeof MagicToast> = {
  title: 'Molecules/Toast',
  component: MagicToast,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    severity: { control: 'select', options: ['info', 'success', 'warning', 'error'] },
    position: { control: 'select', options: ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] },
    dismissible: { control: 'boolean' },
  },
  args: {
    severity: 'success',
    title: 'Saved',
    message: 'Changes persisted to workspace.',
    actionLabel: 'Undo',
    position: 'bottom-right',
    duration: null,
    open: false,
  },
  render: (args) => ({
    components: { MagicToast, MagicButton },
    setup: () => {
      const open = ref(Boolean(args.open));
      return { args, open };
    },
    template: `
      <div>
        <MagicButton label="Show Toast" @click="open = true" />
        <MagicToast v-bind="args" v-model:open="open" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Show Toast' }));
    await expect(document.body.textContent).toContain('Changes persisted to workspace.');
  },
};

export const Variants: Story = {
  args: { severity: 'info', title: 'Info Toast' },
};

export const SizesAndColors: Story = {
  args: { severity: 'warning', position: 'top-right' },
};

export const InteractiveStates: Story = {};

export const DisabledAndLoading: Story = {
  args: { dismissible: false, actionLabel: undefined },
};

export const ErrorAndEdgeCases: Story = {
  args: { severity: 'error', title: 'Sync Error', message: 'Retry connection.' },
};

export const CustomSlotsAndComposition: Story = {
  args: { actionLabel: 'Retry' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
