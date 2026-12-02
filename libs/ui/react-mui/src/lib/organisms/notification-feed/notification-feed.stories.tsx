import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicNotificationFilter,
  MagicNotificationItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButton } from '../../atoms/button/button';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import {
  MagicNotificationFeed,
  type MagicNotificationFeedProps,
} from './notification-feed';

const DEFAULT_NOTIFICATIONS: readonly MagicNotificationItem[] = [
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

function StatefulNotificationFeedDemo(args: MagicNotificationFeedProps) {
  const [items, setItems] = useState<readonly MagicNotificationItem[]>(
    args.items ?? DEFAULT_NOTIFICATIONS,
  );
  const [filter, setFilter] = useState<MagicNotificationFilter>(
    args.activeFilter ?? args.defaultFilter ?? 'all',
  );

  return (
    <MagicNotificationFeed
      {...args}
      items={items}
      activeFilter={filter}
      onFilterChange={(next) => {
        setFilter(next);
        args.onFilterChange?.(next);
      }}
      onMarkRead={(itemId, read) => {
        setItems((prev) =>
          prev.map((item) => (item.id === itemId ? { ...item, read } : item)),
        );
        args.onMarkRead?.(itemId, read);
      }}
      onMarkAllRead={() => {
        setItems((prev) => prev.map((item) => ({ ...item, read: true })));
        args.onMarkAllRead?.();
      }}
      onDismiss={(itemId) => {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
        args.onDismiss?.(itemId);
      }}
      onClearAll={() => {
        setItems([]);
        args.onClearAll?.();
      }}
    />
  );
}

/**
 * `MagicNotificationFeed` is the Material 3 activity/alert stream organism
 * supporting `all` / `unread` / `critical` filtering, count badges, category
 * chips, inline item actions, and read/dismiss controls.
 */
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
      options: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'neutral',
      ],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    dense: { control: 'boolean', table: { category: 'Layout' } },
    elevated: { control: 'boolean', table: { category: 'Appearance' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicNotificationFeed>;

export const Default: Story = {
  render: (args) => <StatefulNotificationFeedDemo {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const criticalTab = canvas.getByRole('tab', { name: /Critical/i });
    await userEvent.click(criticalTab);
    await expect(args.onFilterChange).toHaveBeenCalledWith('critical');
    await expect(canvas.getByText('Posture Alignment Alert')).toBeInTheDocument();
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicNotificationFeed {...args} title="Elevated Feed" elevated />
      <MagicNotificationFeed
        {...args}
        title="Dense Outlined"
        elevated={false}
        dense
        showCategoryChips={false}
      />
    </Stack>
  ),
};

export const SizesAndColors: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicNotificationFeed
        {...args}
        size="sm"
        color="secondary"
        items={DEFAULT_NOTIFICATIONS.slice(0, 2)}
        title="Small Secondary"
      />
      <MagicNotificationFeed
        {...args}
        size="lg"
        color="tertiary"
        items={DEFAULT_NOTIFICATIONS.slice(0, 2)}
        title="Large Tertiary"
      />
    </Stack>
  ),
};

export const DisabledAndLoading: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicNotificationFeed
        {...args}
        disabled
        items={DEFAULT_NOTIFICATIONS.slice(0, 2)}
        title="Disabled Feed"
      />
      <MagicNotificationFeed
        {...args}
        loading
        items={DEFAULT_NOTIFICATIONS.slice(0, 2)}
        title="Loading Feed"
      />
    </Stack>
  ),
};

export const ErrorAndEdgeCases: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicNotificationFeed
        {...args}
        items={[]}
        title="Empty Feed"
        emptyMessage="Inbox zero! No pending alerts."
      />
      <MagicNotificationFeed
        {...args}
        items={[DEFAULT_NOTIFICATIONS[2]]}
        activeFilter="critical"
        title="Filtered Empty"
        emptyFilterMessage="No critical alerts in this window."
      />
    </Stack>
  ),
};

export const CustomSlotsAndComposition: Story = {
  render: (args) => (
    <MagicNotificationFeed
      {...args}
      maxHeight={260}
      headerActionsSlot={
        <MagicButton
          kind="icon"
          variant="text"
          color="neutral"
          size="xs"
          label="Notification preferences"
          leadingIcon="tune"
          ariaLabel="Notification preferences"
        />
      }
      emptySlot={
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: 'center' }}
        >
          Custom empty state
        </Typography>
      }
    />
  ),
};

export const DarkTheme: Story = {
  render: (args) => (
    <MagicMuiThemeProvider palette="dark-theme">
      <Box sx={{ p: 3, bgcolor: 'background.default' }}>
        <StatefulNotificationFeedDemo {...args} />
      </Box>
    </MagicMuiThemeProvider>
  ),
};
