import { describe, expect, it } from 'vitest';
import { MagicNotificationFeed } from './notification-feed';

describe('MagicNotificationFeed', () => {
  it("returns React Native Paper element", () => {
    expect(MagicNotificationFeed({ label: 'Paper' })).toBeTruthy();
  });
});
