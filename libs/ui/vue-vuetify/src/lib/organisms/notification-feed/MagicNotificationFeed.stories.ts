import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicNotificationFilter,
  MagicNotificationItem,
} from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicNotificationFeed from './MagicNotificationFeed.vue';

const DEFAULT_NOTIFICATIONS: MagicNotificationItem[] = [
  {
    id: 'n1',
    title: 'Posture Alignment Alert',
    message: 'Right knee drifted inward during Warrior II hold.',
    timestamp: '2m ago',
    severity: 'warning',
    read: false,
    critical: true,
    category: 'Posture',
    avatarText: 'QF',
    actions: [
      { id: 'replay', label: 'Replay Clip', variant: 'filled', color: 'primary' },
      { id: 'snooze', label: 'Snooze', variant: 'text' },
    ],
  },
  {
    id: 'n2',
    title: 'Production Release v2.4.0',
    message: 'All 6 polyglot UI showcase builds passed visual regression.',
    timestamp: '18m ago',
    severity: 'success',
    read: false,
    category: 'Release',
    icon: 'rocket_launch',
  },
  {
    id: 'n3',
    title: 'Session Summary Ready',
    message: 'Your 30-minute reflective learning quiz report is available.',
    timestamp: '1h ago',
    severity: 'info',
    read: true,
    category: 'Learning',
    icon: 'auto_stories',
  },
];

const meta: Meta<typeof MagicNotificationFeed> = {
  title: 'Organisms/NotificationFeed',
  component: MagicNotificationFeed,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Notifications',
    items: DEFAULT_NOTIFICATIONS,
    defaultFilter: 'all',
    showFilters: true,
    showMarkAllRead: true,
    showClearAll: true,
    showCategoryChips: true,
    elevated: true,
    dense: false,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    onFilterChange: fn(),
    onItemClick: fn(),
    onActionClick: fn(),
    onMarkRead: fn(),
    onMarkAllRead: fn(),
    onDismiss: fn(),
    onClearAll: fn(),
  },
  argTypes: {
    defaultFilter: {
      control: 'select',
      options: ['all', 'unread', 'critical'],
      table: { category: 'State' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MagicNotificationFeed>;

export const Default: Story = {
  render: (args) => ({
    components: { MagicNotificationFeed },
    setup() {
      const items = ref<MagicNotificationItem[]>([...(args.items ?? DEFAULT_NOTIFICATIONS)]);
      const activeFilter = ref<MagicNotificationFilter>(args.defaultFilter ?? 'all');
      const handleMarkRead = (id: string, read: boolean) => {
        items.value = items.value.map((i) => (i.id === id ? { ...i, read } : i));
      };
      const handleMarkAllRead = () => {
        items.value = items.value.map((i) => ({ ...i, read: true }));
      };
      const handleDismiss = (id: string) => {
        items.value = items.value.filter((i) => i.id !== id);
      };
      const handleClearAll = () => {
        items.value = [];
      };
      return {
        args,
        items,
        activeFilter,
        handleMarkRead,
        handleMarkAllRead,
        handleDismiss,
        handleClearAll,
      };
    },
    template: `
      <MagicNotificationFeed
        v-bind="args"
        :items="items"
        v-model:active-filter="activeFilter"
        @mark-read="handleMarkRead"
        @mark-all-read="handleMarkAllRead"
        @dismiss="handleDismiss"
        @clear-all="handleClearAll"
      />
    `,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: /Critical/i }));
    await expect(args.onFilterChange).toHaveBeenCalledWith('critical');
    await expect(canvas.getByText('Posture Alignment Alert')).toBeInTheDocument();
  },
};

export const Variants: Story = {
  render: (args) => ({
    components: { MagicNotificationFeed },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicNotificationFeed v-bind="args" title="Elevated Feed" :elevated="true" />
        <MagicNotificationFeed v-bind="args" title="Dense Outlined" :elevated="false" :dense="true" :show-category-chips="false" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: (args) => ({
    components: { MagicNotificationFeed },
    setup: () => ({ args, subset: DEFAULT_NOTIFICATIONS.slice(0, 2) }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicNotificationFeed v-bind="args" size="sm" color="secondary" :items="subset" title="Small Secondary" />
        <MagicNotificationFeed v-bind="args" size="lg" color="tertiary" :items="subset" title="Large Tertiary" />
      </div>
    `,
  }),
};

export const DisabledAndLoading: Story = {
  render: (args) => ({
    components: { MagicNotificationFeed },
    setup: () => ({ args, subset: DEFAULT_NOTIFICATIONS.slice(0, 2) }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicNotificationFeed v-bind="args" :disabled="true" :items="subset" title="Disabled Feed" />
        <MagicNotificationFeed v-bind="args" :loading="true" :items="subset" title="Loading Feed" />
      </div>
    `,
  }),
};

export const ErrorAndEdgeCases: Story = {
  render: (args) => ({
    components: { MagicNotificationFeed },
    setup: () => ({ args, single: [DEFAULT_NOTIFICATIONS[2]] }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicNotificationFeed v-bind="args" :items="[]" title="Empty Feed" empty-message="Inbox zero! No pending alerts." />
        <MagicNotificationFeed v-bind="args" :items="single" active-filter="critical" title="Filtered Empty" empty-filter-message="No critical alerts in this window." />
      </div>
    `,
  }),
};

export const CustomSlotsAndComposition: Story = {
  render: (args) => ({
    components: { MagicNotificationFeed, MagicButton },
    setup: () => ({ args }),
    template: `
      <MagicNotificationFeed v-bind="args" :max-height="260">
        <template #headerActions>
          <MagicButton kind="icon" variant="text" color="neutral" size="xs" label="Preferences" leading-icon="tune" aria-label="Notification preferences" />
        </template>
      </MagicNotificationFeed>
    `,
  }),
};

export const DarkTheme: Story = {
  render: (args) => ({
    components: { MagicNotificationFeed },
    setup: () => ({ args }),
    template: `
      <v-theme-provider theme="dark-theme" with-background class="pa-4">
        <MagicNotificationFeed v-bind="args" />
      </v-theme-provider>
    `,
  }),
};
