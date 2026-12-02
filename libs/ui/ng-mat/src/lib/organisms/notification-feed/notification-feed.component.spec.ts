import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicNotificationItem } from '@mono-magic/atomic-design-interfaces';
import { MagicNotificationFeedComponent } from './notification-feed.component';

const FEED_ITEMS: readonly MagicNotificationItem[] = [
  {
    id: 'n1',
    title: 'Posture Alert',
    message: 'Student knee alignment shifted during squat rep 4.',
    timestamp: '2m ago',
    severity: 'error',
    read: false,
    critical: true,
    category: 'Posture',
    avatarText: 'AL',
    actions: [
      { id: 'review', label: 'Review Clip', variant: 'filled', color: 'error' },
    ],
  },
  {
    id: 'n2',
    title: 'Order Dispatched',
    message: 'Order #4021 has left the fulfillment center.',
    timestamp: '15m ago',
    severity: 'success',
    read: true,
    critical: false,
    category: 'Order',
  },
  {
    id: 'n3',
    title: 'Build Warning',
    message: 'Bundle size increased by 4% on feature branch.',
    timestamp: '1h ago',
    severity: 'warning',
    read: false,
    critical: false,
    category: 'CI',
    disabled: true,
  },
];

describe('MagicNotificationFeedComponent (ng-mat)', () => {
  it('renders items, computes unread/critical counts, and filters strictly by all/unread/critical', () => {
    TestBed.configureTestingModule({
      imports: [MagicNotificationFeedComponent],
    });
    const fixture = TestBed.createComponent(MagicNotificationFeedComponent);
    const filterSpy = vi.fn();

    fixture.componentRef.setInput('testId', 'activity-feed');
    fixture.componentRef.setInput('title', 'Activity Stream');
    fixture.componentRef.setInput('items', FEED_ITEMS);
    fixture.componentInstance.filterChange.subscribe(filterSpy);
    fixture.detectChanges();

    expect(fixture.componentInstance.unreadCount()).toBe(2);
    expect(fixture.componentInstance.criticalCount()).toBe(1);
    expect(fixture.componentInstance.filteredItems().length).toBe(3);

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="activity-feed"]')).toBeTruthy();
    expect(el.textContent).toContain('Activity Stream');
    expect(el.textContent).toContain('Posture');

    const tabBadges = el.querySelectorAll('magic-tabs magic-badge');
    expect(tabBadges.length).toBe(3);
    expect(Array.from(tabBadges).map((b) => b.textContent?.trim())).toEqual([
      '3',
      '2',
      '1',
    ]);

    fixture.componentRef.setInput('activeFilter', 'unread');
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredItems().map((i) => i.id)).toEqual([
      'n1',
      'n3',
    ]);

    fixture.componentRef.setInput('activeFilter', 'critical');
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredItems().map((i) => i.id)).toEqual([
      'n1',
    ]);
  });

  it('emits itemClick, actionClick, markRead, dismissed, markAllRead, and clearAll', () => {
    TestBed.configureTestingModule({
      imports: [MagicNotificationFeedComponent],
    });
    const fixture = TestBed.createComponent(MagicNotificationFeedComponent);
    const itemSpy = vi.fn();
    const actionSpy = vi.fn();
    const readSpy = vi.fn();
    const dismissSpy = vi.fn();
    const markAllSpy = vi.fn();
    const clearAllSpy = vi.fn();

    fixture.componentRef.setInput('items', FEED_ITEMS);
    fixture.componentInstance.itemClick.subscribe(itemSpy);
    fixture.componentInstance.actionClick.subscribe(actionSpy);
    fixture.componentInstance.markRead.subscribe(readSpy);
    fixture.componentInstance.dismissed.subscribe(dismissSpy);
    fixture.componentInstance.markAllRead.subscribe(markAllSpy);
    fixture.componentInstance.clearAll.subscribe(clearAllSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const reviewBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Review Clip'),
    );
    reviewBtn?.click();
    expect(actionSpy).toHaveBeenCalledWith({
      item: FEED_ITEMS[0],
      action: FEED_ITEMS[0].actions![0],
    });

    const markReadBtn = el.querySelector<HTMLButtonElement>(
      'button[aria-label="Mark as read: Posture Alert"]',
    );
    markReadBtn?.click();
    expect(readSpy).toHaveBeenCalledWith({ itemId: 'n1', read: true });

    const dismissBtn = el.querySelector<HTMLButtonElement>(
      'button[aria-label="Dismiss: Posture Alert"]',
    );
    dismissBtn?.click();
    expect(dismissSpy).toHaveBeenCalledWith('n1');

    const markAllBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Mark all read'),
    );
    markAllBtn?.click();
    expect(markAllSpy).toHaveBeenCalledTimes(1);

    const clearAllBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Clear all'),
    );
    clearAllBtn?.click();
    expect(clearAllSpy).toHaveBeenCalledTimes(1);

    const firstRow = el.querySelector<HTMLButtonElement>(
      '[data-notification-id="n1"] magic-list-item button',
    );
    firstRow?.click();
    expect(itemSpy).toHaveBeenCalledWith(FEED_ITEMS[0]);
  });

  it('renders empty state when items is empty and emptyFilterMessage when filter yields 0 results', () => {
    TestBed.configureTestingModule({
      imports: [MagicNotificationFeedComponent],
    });
    const fixture = TestBed.createComponent(MagicNotificationFeedComponent);

    fixture.componentRef.setInput('items', []);
    fixture.componentRef.setInput('emptyMessage', 'All caught up!');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('All caught up!');

    fixture.componentRef.setInput('items', [FEED_ITEMS[1]]);
    fixture.componentRef.setInput('activeFilter', 'critical');
    fixture.componentRef.setInput(
      'emptyFilterMessage',
      'No critical alerts right now.',
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'No critical alerts right now.',
    );
  });

  it('respects disabled, loading, dense, and maxHeight inputs', () => {
    TestBed.configureTestingModule({
      imports: [MagicNotificationFeedComponent],
    });
    const fixture = TestBed.createComponent(MagicNotificationFeedComponent);
    const markAllSpy = vi.fn();

    fixture.componentRef.setInput('testId', 'disabled-feed');
    fixture.componentRef.setInput('items', FEED_ITEMS);
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('dense', true);
    fixture.componentRef.setInput('maxHeight', 280);
    fixture.componentInstance.markAllRead.subscribe(markAllSpy);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.className).toContain('magic-notification-feed--dense');
    expect(host.className).toContain('magic-notification-feed--disabled');
    expect(host.querySelector('magic-progress-indicator')).toBeTruthy();

    const listEl = host.querySelector(
      '.magic-notification-feed__list',
    ) as HTMLElement;
    expect(listEl.style.maxHeight).toBe('280px');

    const markAllBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Mark all read'),
    );
    expect(markAllBtn?.disabled).toBe(true);
    markAllBtn?.click();
    expect(markAllSpy).not.toHaveBeenCalled();
  });
});
