import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicAlert from './MagicAlert.vue';

const meta: Meta<typeof MagicAlert> = {
  title: 'Molecules/Alert',
  component: MagicAlert,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    severity: { control: 'select', options: ['info', 'success', 'warning', 'error'] },
    variant: { control: 'select', options: ['standard', 'filled', 'outlined'] },
    dismissible: { control: 'boolean' },
    hideIcon: { control: 'boolean' },
  },
  args: {
    severity: 'info',
    variant: 'standard',
    title: 'Heads Up',
    message: 'Storybook visual baselines are up to date.',
    dismissible: true,
    actionLabel: 'Details',
    onActionClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Details' }));
    await expect(args.onActionClick).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicAlert },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicAlert variant="standard" severity="info" message="Standard alert" />
        <MagicAlert variant="filled" severity="success" message="Filled alert" />
        <MagicAlert variant="outlined" severity="warning" message="Outlined alert" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicAlert },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicAlert severity="info" message="Info" size="sm" />
        <MagicAlert severity="success" message="Success" />
        <MagicAlert severity="warning" message="Warning" />
        <MagicAlert severity="error" message="Error" size="lg" />
      </div>
    `,
  }),
};

export const InteractiveStates: Story = {};

export const DisabledAndLoading: Story = {
  args: { hideIcon: true, dismissible: false, actionLabel: undefined },
};

export const ErrorAndEdgeCases: Story = {
  args: { severity: 'error', variant: 'filled', title: 'Build Failed', message: 'Check CI logs.' },
};

export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicAlert },
    template: `
      <MagicAlert severity="success" message="Synced">
        <template #action><span class="text-caption">v2.0</span></template>
      </MagicAlert>
    `,
  }),
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
