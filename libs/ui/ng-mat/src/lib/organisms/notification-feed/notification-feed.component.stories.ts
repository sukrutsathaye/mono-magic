import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicNotificationItem } from '@mono-magic/atomic-design-interfaces';
import { MagicNotificationFeedComponent } from './notification-feed.component';

const SAMPLE_ITEMS: readonly MagicNotificationItem[] = [
  {
    id: 'n1',
    title: 'Posture Deviation Detected',
    message: 'Back angle exceeded threshold during rep 5 in live coaching.',
    timestamp: '1m ago',
    severity: 'error',
    read: false,
    critical: true,
    category: 'Posture',
    avatarText: 'PT',
    actions: [
      { id: 'inspect', label: 'Inspect Frame', variant: 'filled', color: 'error' },
      { id: 'cue', label: 'Send Cue', variant: 'outlined', color: 'primary' },
    ],
  },
  {
    id: 'n2',
    title: 'Order #4820 Shipped',
    message: 'Express courier picked up the storefront package.',
    timestamp: '12m ago',
    severity: 'success',
    read: false,
    critical: false,
    category: 'Order',
    icon: 'local_shipping',
  },
  {
    id: 'n3',
    title: 'Coverage Report Ready',
    message: 'All UI libraries passed >=80% V8 branch and line thresholds.',
    timestamp: '2h ago',
    severity: 'info',
    read: true,
    critical: false,
    category: 'CI',
  },
];

/**
 * `MagicNotificationFeedComponent` is the Material 3 real-time alert & activity
 * stream organism composing `MagicCardComponent`, `MagicTabsComponent`,
 * `MagicListItemComponent`, `MagicAvatarComponent`, `MagicBadgeComponent`,
 * `MagicChipComponent`, and `MagicButtonComponent`.
 */
const meta: Meta<MagicNotificationFeedComponent> = {
  title: 'Organisms/NotificationFeed',
  component: MagicNotificationFeedComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    title: 'Notifications',
    items: SAMPLE_ITEMS,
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
    filterChange: fn(),
    itemClick: fn(),
    actionClick: fn(),
    markRead: fn(),
    markAllRead: fn(),
    dismissed: fn(),
    clearAll: fn(),
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    items: { control: 'object', table: { category: 'Content' } },
    activeFilter: {
      control: 'select',
      options: ['all', 'unread', 'critical'],
      table: { category: 'State' },
    },
    defaultFilter: {
      control: 'select',
      options: ['all', 'unread', 'critical'],
      table: { category: 'State' },
    },
    showFilters: { control: 'boolean', table: { category: 'Behavior' } },
    showMarkAllRead: { control: 'boolean', table: { category: 'Behavior' } },
    showClearAll: { control: 'boolean', table: { category: 'Behavior' } },
    showCategoryChips: { control: 'boolean', table: { category: 'Behavior' } },
    maxHeight: { control: 'number', table: { category: 'Layout' } },
    emptyMessage: { control: 'text', table: { category: 'Content' } },
    emptyFilterMessage: { control: 'text', table: { category: 'Content' } },
    elevated: { control: 'boolean', table: { category: 'Appearance' } },
    dense: { control: 'boolean', table: { category: 'Layout' } },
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
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    filterChange: { action: 'filterChange', table: { category: 'Events' } },
    itemClick: { action: 'itemClick', table: { category: 'Events' } },
    actionClick: { action: 'actionClick', table: { category: 'Events' } },
    markRead: { action: 'markRead', table: { category: 'Events' } },
    markAllRead: { action: 'markAllRead', table: { category: 'Events' } },
    dismissed: { action: 'dismissed', table: { category: 'Events' } },
    clearAll: { action: 'clearAll', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicNotificationFeedComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Posture Deviation Detected')).toBeTruthy();

    await userEvent.click(canvas.getByRole('button', { name: 'Inspect Frame' }));
    await expect(args.actionClick).toHaveBeenCalledWith(
      expect.objectContaining({
        item: expect.objectContaining({ id: 'n1' }),
        action: expect.objectContaining({ id: 'inspect' }),
      }),
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Mark all read' }));
    await expect(args.markAllRead).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: {
    title: 'Compact Critical Alerts',
    defaultFilter: 'critical',
    elevated: false,
    dense: true,
  },
};

export const SizesAndColors: Story = {
  args: {
    title: 'Secondary Stream',
    size: 'sm',
    color: 'secondary',
    maxHeight: 260,
  },
};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    loading: true,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const clearBtn = canvas.getByRole('button', { name: 'Clear all' });
    await expect(clearBtn).toBeDisabled();
    await expect(args.clearAll).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    title: 'Empty Feed',
    items: [],
    emptyMessage: 'No active alerts. You are all caught up!',
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    title: 'Live Coaching Alerts',
    showCategoryChips: true,
    items: SAMPLE_ITEMS.slice(0, 2),
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    title: 'Dark Activity Feed',
    color: 'tertiary',
  },
};
