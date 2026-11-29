import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import MagicAvatar from './MagicAvatar.vue';

const meta: Meta<typeof MagicAvatar> = {
  title: 'Molecules/Avatar',
  component: MagicAvatar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'] },
    shape: { control: 'select', options: ['circle', 'rounded', 'square'] },
    status: { control: 'select', options: [undefined, 'online', 'busy', 'offline'] },
  },
  args: {
    name: 'Sukrut Sathaye',
    size: 'md',
    color: 'primary',
    shape: 'circle',
    status: 'online',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('SS')).toBeTruthy();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicAvatar },
    template: `
      <div class="d-flex ga-4 align-center">
        <MagicAvatar name="Circle Avatar" shape="circle" />
        <MagicAvatar name="Rounded Avatar" shape="rounded" color="secondary" />
        <MagicAvatar name="Square Avatar" shape="square" color="tertiary" />
        <MagicAvatar icon="person" color="neutral" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicAvatar },
    template: `
      <div class="d-flex ga-3 align-center">
        <MagicAvatar initials="XS" size="xs" color="primary" />
        <MagicAvatar initials="SM" size="sm" color="secondary" />
        <MagicAvatar initials="MD" size="md" color="tertiary" />
        <MagicAvatar initials="LG" size="lg" color="success" />
        <MagicAvatar initials="XL" size="xl" color="warning" />
      </div>
    `,
  }),
};

export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicAvatar },
    template: `
      <div class="d-flex ga-4 align-center">
        <MagicAvatar name="Online User" status="online" />
        <MagicAvatar name="Busy User" status="busy" />
        <MagicAvatar name="Offline User" status="offline" />
      </div>
    `,
  }),
};

export const DisabledAndLoading: Story = {
  args: { status: 'offline', color: 'neutral' },
};

export const ErrorAndEdgeCases: Story = {
  args: { name: 'A', initials: 'A' },
};

export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicAvatar },
    template: `<MagicAvatar color="secondary"><span>VIP</span></MagicAvatar>`,
  }),
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
