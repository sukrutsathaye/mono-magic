import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicCard from './MagicCard.vue';

const meta: Meta<typeof MagicCard> = {
  title: 'Molecules/Card',
  component: MagicCard,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    appearance: { control: 'select', options: ['outlined', 'raised'] },
    variant: { control: 'select', options: ['basic', 'with-actions', 'with-chips'] },
    imageSize: { control: 'select', options: ['small', 'medium', 'large', 'extra-large', 'full'] },
    alignActions: { control: 'select', options: ['start', 'end'] },
  },
  args: {
    title: 'Material 3 Card',
    subtitle: 'Vue 3 + Vuetify 3',
    content: 'Composable surface for content, chips, and actions.',
    appearance: 'outlined',
    variant: 'with-actions',
    actions: [
      { id: 'learn', label: 'Learn More', variant: 'text', color: 'primary' },
      { id: 'apply', label: 'Apply', variant: 'filled', color: 'primary' },
    ],
    onActionClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await expect(args.onActionClick).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  render: () => ({
    components: { MagicCard },
    template: `
      <div class="d-flex flex-wrap ga-4">
        <MagicCard title="Outlined" content="Subtle border surface" appearance="outlined" width="260px" />
        <MagicCard title="Raised" content="Elevated shadow surface" appearance="raised" :elevation="4" width="260px" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicCard },
    template: `
      <div class="d-flex flex-wrap ga-4">
        <MagicCard title="Compact" content="240px width" width="240px" :chips="[{ label: 'xs' }]" />
        <MagicCard title="Wide" content="340px width" width="340px" :chips="[{ label: 'lg' }, { label: 'Material 3' }]" />
      </div>
    `,
  }),
};

export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicCard },
    template: `
      <MagicCard
        title="Actionable Card"
        content="Start-aligned action bar"
        align-actions="start"
        :actions="[{ label: 'Inspect', variant: 'tonal', color: 'secondary' }]"
      />
    `,
  }),
};

export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicCard },
    template: `
      <MagicCard
        title="Disabled Actions"
        content="Actions locked while syncing"
        :actions="[{ label: 'Submit', disabled: true }]"
      />
    `,
  }),
};

export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicCard },
    template: `<MagicCard title="Minimal Card" />`,
  }),
};

export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicCard },
    template: `
      <MagicCard title="Slotted Card" subtitle="Custom header & footer">
        <p>Projected body content inside default slot.</p>
        <template #footer>
          <span class="text-caption text-medium-emphasis">Updated just now</span>
        </template>
      </MagicCard>
    `,
  }),
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
