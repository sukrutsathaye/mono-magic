import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import type { MagicNotificationItem } from '@mono-magic/atomic-design-interfaces';
import MagicNotificationFeed from './MagicNotificationFeed.svelte';

const SAMPLE_ITEMS: MagicNotificationItem[] = [
  {
    id: 'n1',
    title: 'Posture Drift Detected',
    message: 'Left shoulder dropped 8 degrees.',
    timestamp: '2m ago',
    severity: 'warning',
    read: false,
    critical: true,
    category: 'Posture',
    avatarText: 'QF',
    actions: [{ id: 'review', label: 'Review', variant: 'filled', color: 'primary' }],
  },
  {
    id: 'n2',
    title: 'Deployment Succeeded',
    message: 'v2.4.0 is live.',
    timestamp: '15m ago',
    severity: 'success',
    read: true,
    category: 'Deploy',
    icon: '🚀',
  },
  {
    id: 'n3',
    title: 'Quota Warning',
    message: '90% rate limit reached.',
    timestamp: '1h ago',
    severity: 'error',
    read: false,
    critical: false,
    disabled: true,
  },
];

describe('MagicNotificationFeed (svelte-tw)', () => {
  it('renders notifications, categories, inline actions, and fires callbacks', async () => {
    const onItemClick = vi.fn();
    const onActionClick = vi.fn();
    const onMarkRead = vi.fn();
    const onDismiss = vi.fn();
    const onMarkAllRead = vi.fn();
    const onClearAll = vi.fn();

    render(MagicNotificationFeed, {
      props: {
        testId: 'feed',
        items: SAMPLE_ITEMS,
        showMarkAllRead: true,
        showClearAll: true,
        onItemClick,
        onActionClick,
        onMarkRead,
        onDismiss,
        onMarkAllRead,
        onClearAll,
      },
    });

    expect(screen.getByText('Notifications')).toBeTruthy();
    expect(screen.getByText('Posture Drift Detected')).toBeTruthy();
    expect(screen.getByText('Posture')).toBeTruthy();

    await fireEvent.click(screen.getByTestId('feed-action-n1-review'));
    expect(onActionClick).toHaveBeenCalledWith(
      SAMPLE_ITEMS[0],
      SAMPLE_ITEMS[0].actions?.[0],
    );

    await fireEvent.click(screen.getByTestId('feed-toggle-read-n1'));
    expect(onMarkRead).toHaveBeenCalledWith('n1', true);

    await fireEvent.click(screen.getByTestId('feed-dismiss-n2'));
    expect(onDismiss).toHaveBeenCalledWith('n2');

    await fireEvent.click(screen.getByTestId('feed-mark-all-read'));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    await fireEvent.click(screen.getByTestId('feed-clear-all'));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it('filters by unread and critical (Boolean(item.critical)) and renders empty states', async () => {
    const onFilterChange = vi.fn();
    render(MagicNotificationFeed, {
      props: {
        testId: 'feed',
        items: SAMPLE_ITEMS,
        onFilterChange,
      },
    });

    await fireEvent.click(screen.getByRole('tab', { name: /Critical/i }));
    expect(onFilterChange).toHaveBeenCalledWith('critical');
    expect(screen.getByText('Posture Drift Detected')).toBeTruthy();
    expect(screen.queryByText('Quota Warning')).toBeNull();

    render(MagicNotificationFeed, {
      props: {
        testId: 'empty',
        items: [],
        emptyMessage: 'Inbox zero!',
      },
    });
    expect(screen.getByText('Inbox zero!')).toBeTruthy();

    render(MagicNotificationFeed, {
      props: {
        testId: 'filtered-empty',
        items: [SAMPLE_ITEMS[1]],
        activeFilter: 'critical',
        emptyFilterMessage: 'No critical alerts.',
      },
    });
    expect(screen.getByText('No critical alerts.')).toBeTruthy();
  });

  it('supports dense, loading, disabled, and maxHeight', async () => {
    const onMarkAllRead = vi.fn();
    render(MagicNotificationFeed, {
      props: {
        testId: 'disabled-feed',
        items: SAMPLE_ITEMS,
        dense: true,
        elevated: false,
        loading: true,
        disabled: true,
        maxHeight: 240,
        onMarkAllRead,
      },
    });

    await fireEvent.click(screen.getByTestId('disabled-feed-mark-all-read'));
    expect(onMarkAllRead).not.toHaveBeenCalled();
  });
});
