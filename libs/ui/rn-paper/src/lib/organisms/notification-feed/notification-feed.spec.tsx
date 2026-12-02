import { createRef } from 'react';
import { Text, type View } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MagicNotificationItem } from '@mono-magic/atomic-design-interfaces';
import { MagicPaperProvider } from '../../theme/paper-theme';
import { MagicNotificationFeed } from './notification-feed';

const SAMPLE_NOTIFICATIONS: readonly MagicNotificationItem[] = [
  {
    id: 'n1',
    title: 'Posture Drift Detected',
    message: 'Left shoulder dropped 8 degrees during Warrior II.',
    timestamp: '2m ago',
    severity: 'warning',
    read: false,
    critical: true,
    category: 'Posture',
    avatarText: 'QF',
    actions: [
      { id: 'review', label: 'Review', variant: 'filled', color: 'primary' },
      { id: 'mute', label: 'Mute', variant: 'text' },
    ],
  },
  {
    id: 'n2',
    title: 'Deployment Succeeded',
    message: 'v2.4.0 is live across all regions.',
    timestamp: '15m ago',
    severity: 'success',
    read: true,
    category: 'Deploy',
    icon: 'rocket_launch',
  },
  {
    id: 'n3',
    title: 'Quota Warning',
    message: 'API gateway reached 90% of hourly rate limit.',
    timestamp: '1h ago',
    severity: 'error',
    read: false,
    critical: false,
    disabled: true,
  },
];

describe('MagicNotificationFeed (rn-paper)', () => {
  it('renders notifications, unread count, categories, and fires item/action callbacks', () => {
    const onItemClick = vi.fn();
    const onActionClick = vi.fn();
    const onMarkRead = vi.fn();
    const onDismiss = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicNotificationFeed
          testId="feed"
          items={SAMPLE_NOTIFICATIONS}
          onItemClick={onItemClick}
          onActionClick={onActionClick}
          onMarkRead={onMarkRead}
          onDismiss={onDismiss}
        />
      </MagicPaperProvider>,
    );

    expect(screen.getByText('Notifications')).toBeTruthy();
    expect(screen.getByText('Posture Drift Detected')).toBeTruthy();
    expect(screen.getByText('Posture')).toBeTruthy();

    fireEvent.click(screen.getByTestId('feed-action-n1-review'));
    expect(onActionClick).toHaveBeenCalledWith(
      SAMPLE_NOTIFICATIONS[0],
      SAMPLE_NOTIFICATIONS[0].actions?.[0],
    );

    fireEvent.click(screen.getByTestId('feed-toggle-read-n1'));
    expect(onMarkRead).toHaveBeenCalledWith('n1', true);

    fireEvent.click(screen.getByTestId('feed-dismiss-n2'));
    expect(onDismiss).toHaveBeenCalledWith('n2');

    fireEvent.click(screen.getByText('Deployment Succeeded'));
    expect(onItemClick).toHaveBeenCalledWith(SAMPLE_NOTIFICATIONS[1]);
  });

  it('filters by all, unread, and critical (strictly Boolean(item.critical))', () => {
    const onFilterChange = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicNotificationFeed
          testId="feed"
          items={SAMPLE_NOTIFICATIONS}
          onFilterChange={onFilterChange}
        />
      </MagicPaperProvider>,
    );

    fireEvent.click(screen.getByRole('tab', { name: /Unread/i }));
    expect(onFilterChange).toHaveBeenCalledWith('unread');
    expect(screen.queryByText('Deployment Succeeded')).toBeNull();
    expect(screen.getByText('Posture Drift Detected')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Critical/i }));
    expect(onFilterChange).toHaveBeenCalledWith('critical');
    expect(screen.getByText('Posture Drift Detected')).toBeTruthy();
    expect(screen.queryByText('Quota Warning')).toBeNull();
  });

  it('triggers mark-all-read and clear-all header actions', () => {
    const onMarkAllRead = vi.fn();
    const onClearAll = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicNotificationFeed
          testId="feed"
          items={SAMPLE_NOTIFICATIONS}
          showMarkAllRead
          showClearAll
          onMarkAllRead={onMarkAllRead}
          onClearAll={onClearAll}
        />
      </MagicPaperProvider>,
    );

    fireEvent.click(screen.getByTestId('feed-mark-all-read'));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('feed-clear-all'));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it('renders emptyMessage when items is empty and emptyFilterMessage when filtered out', () => {
    const { rerender } = render(
      <MagicPaperProvider>
        <MagicNotificationFeed
          testId="feed"
          items={[]}
          emptyMessage="All caught up!"
        />
      </MagicPaperProvider>,
    );

    expect(screen.getByText('All caught up!')).toBeTruthy();

    rerender(
      <MagicPaperProvider>
        <MagicNotificationFeed
          testId="feed"
          items={[SAMPLE_NOTIFICATIONS[1]]}
          activeFilter="critical"
          emptyFilterMessage="No critical alerts right now."
        />
      </MagicPaperProvider>,
    );

    expect(screen.getByText('No critical alerts right now.')).toBeTruthy();
  });

  it('supports dense, maxHeight, loading, disabled, custom slots, and forwards ref', () => {
    const ref = createRef<View>();
    const onMarkAllRead = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicNotificationFeed
          ref={ref}
          testId="feed-custom"
          items={SAMPLE_NOTIFICATIONS}
          dense
          elevated={false}
          maxHeight={240}
          loading
          disabled
          headerActionsSlot={<Text testID="custom-header">Filter</Text>}
          onMarkAllRead={onMarkAllRead}
        />
      </MagicPaperProvider>,
    );

    expect(ref.current).toBeTruthy();
    expect(screen.getByTestId('custom-header')).toBeTruthy();

    fireEvent.click(screen.getByTestId('feed-custom-mark-all-read'));
    expect(onMarkAllRead).not.toHaveBeenCalled();
  });
});
