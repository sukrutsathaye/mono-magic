import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicNotificationItem } from '@mono-magic/atomic-design-interfaces';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicNotificationFeed from './MagicNotificationFeed.svelte';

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
    icon: '🚀',
  },
  {
    id: 'n3',
    title: 'Session Summary Ready',
    message: 'Your 30-minute reflective learning quiz report is available.',
    timestamp: '1h ago',
    severity: 'info',
    read: true,
    category: 'Learning',
    icon: '📖',
  },
];

const meta: Meta<typeof MagicNotificationFeed> = {
  title: 'Organisms/NotificationFeed',
  component: MagicNotificationFeed,
  tags: ['autodocs', 'snapshot'],
  args: {
    testId: 'magic-notification-feed',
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
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: /Critical/i }));
    await expect(args.onFilterChange).toHaveBeenCalledWith('critical');
    await expect(canvas.getByText('Posture Alignment Alert')).toBeInTheDocument();
  },
};

export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNotificationFeed,
      layout: 'row',
      items: [
        {
          label: 'Elevated Feed',
          props: {
            testId: 'feed-elevated',
            title: 'Elevated Feed',
            items: DEFAULT_NOTIFICATIONS,
            elevated: true,
          },
        },
        {
          label: 'Dense Outlined',
          props: {
            testId: 'feed-dense',
            title: 'Dense Outlined',
            items: DEFAULT_NOTIFICATIONS,
            elevated: false,
            dense: true,
            showCategoryChips: false,
          },
        },
      ],
    },
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNotificationFeed,
      layout: 'row',
      items: [
        {
          label: 'Small Secondary',
          props: {
            testId: 'feed-sm',
            size: 'sm',
            color: 'secondary',
            items: DEFAULT_NOTIFICATIONS.slice(0, 2),
            title: 'Small Secondary',
          },
        },
        {
          label: 'Large Tertiary',
          props: {
            testId: 'feed-lg',
            size: 'lg',
            color: 'tertiary',
            items: DEFAULT_NOTIFICATIONS.slice(0, 2),
            title: 'Large Tertiary',
          },
        },
      ],
    },
  }),
};

export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNotificationFeed,
      layout: 'row',
      items: [
        {
          label: 'Disabled',
          props: {
            testId: 'feed-disabled',
            disabled: true,
            items: DEFAULT_NOTIFICATIONS.slice(0, 2),
            title: 'Disabled Feed',
          },
        },
        {
          label: 'Loading',
          props: {
            testId: 'feed-loading',
            loading: true,
            items: DEFAULT_NOTIFICATIONS.slice(0, 2),
            title: 'Loading Feed',
          },
        },
      ],
    },
  }),
};

export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNotificationFeed,
      layout: 'row',
      items: [
        {
          label: 'Empty Feed',
          props: {
            testId: 'feed-empty',
            items: [],
            title: 'Empty Feed',
            emptyMessage: 'Inbox zero! No pending alerts.',
          },
        },
        {
          label: 'Filtered Empty',
          props: {
            testId: 'feed-filtered-empty',
            items: [DEFAULT_NOTIFICATIONS[2]],
            activeFilter: 'critical',
            title: 'Filtered Empty',
            emptyFilterMessage: 'No critical alerts in this window.',
          },
        },
      ],
    },
  }),
};

export const CustomSlotsAndComposition: Story = {
  args: {
    maxHeight: 260,
    headerActionsSlot: createRawSnippet(() => ({
      render: () => `<span style="font-size:12px;opacity:0.75;">⚙️ Preferences</span>`,
    })),
  },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  args: {
    testId: 'feed-dark',
  },
};
