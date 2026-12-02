import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import type { MagicNotificationItem } from '@mono-magic/atomic-design-interfaces';
import { createMagicVuetify } from '../../vuetify';
import MagicNotificationFeed from './MagicNotificationFeed.vue';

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
    icon: 'rocket_launch',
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

function mountFeed(props: InstanceType<typeof MagicNotificationFeed>['$props']) {
  return mount(MagicNotificationFeed, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicNotificationFeed (vue-vuetify)', () => {
  it('renders notifications, categories, inline actions, and emits callbacks', async () => {
    const onItemClick = vi.fn();
    const onActionClick = vi.fn();
    const onMarkRead = vi.fn();
    const onDismiss = vi.fn();
    const onMarkAllRead = vi.fn();
    const onClearAll = vi.fn();

    const wrapper = mountFeed({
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
    });

    expect(wrapper.text()).toContain('Notifications');
    expect(wrapper.text()).toContain('Posture Drift Detected');
    expect(wrapper.text()).toContain('Posture');

    await wrapper.find('[data-testid="feed-action-n1-review"]').trigger('click');
    expect(onActionClick).toHaveBeenCalledWith(
      SAMPLE_ITEMS[0],
      SAMPLE_ITEMS[0].actions?.[0],
    );

    await wrapper.find('[data-testid="feed-toggle-read-n1"]').trigger('click');
    expect(onMarkRead).toHaveBeenCalledWith('n1', true);

    await wrapper.find('[data-testid="feed-dismiss-n2"]').trigger('click');
    expect(onDismiss).toHaveBeenCalledWith('n2');

    await wrapper.find('[data-testid="feed-mark-all-read"]').trigger('click');
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    await wrapper.find('[data-testid="feed-clear-all"]').trigger('click');
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it('filters by unread and critical (Boolean(item.critical)) and renders empty states', () => {
    const unreadFeed = mountFeed({
      testId: 'unread',
      items: SAMPLE_ITEMS,
      activeFilter: 'unread',
    });
    expect(unreadFeed.text()).toContain('Posture Drift Detected');
    expect(unreadFeed.text()).not.toContain('Deployment Succeeded');

    const criticalFeed = mountFeed({
      testId: 'critical',
      items: SAMPLE_ITEMS,
      activeFilter: 'critical',
    });
    expect(criticalFeed.text()).toContain('Posture Drift Detected');
    expect(criticalFeed.text()).not.toContain('Quota Warning');

    const emptyFeed = mountFeed({
      testId: 'empty',
      items: [],
      emptyMessage: 'Inbox zero!',
    });
    expect(emptyFeed.text()).toContain('Inbox zero!');

    const filteredEmpty = mountFeed({
      testId: 'filtered-empty',
      items: [SAMPLE_ITEMS[1]],
      activeFilter: 'critical',
      emptyFilterMessage: 'No critical alerts.',
    });
    expect(filteredEmpty.text()).toContain('No critical alerts.');
  });

  it('supports dense, loading, disabled, and maxHeight', async () => {
    const onMarkAllRead = vi.fn();
    const wrapper = mountFeed({
      testId: 'disabled-feed',
      items: SAMPLE_ITEMS,
      dense: true,
      elevated: false,
      loading: true,
      disabled: true,
      maxHeight: 240,
      onMarkAllRead,
    });

    await wrapper.find('[data-testid="disabled-feed-mark-all-read"]').trigger('click');
    expect(onMarkAllRead).not.toHaveBeenCalled();
  });
});
