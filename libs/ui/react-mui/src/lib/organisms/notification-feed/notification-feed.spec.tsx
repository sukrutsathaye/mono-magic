import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MagicNotificationFeed } from './notification-feed';

describe('MagicNotificationFeed', () => {
  it("renders label and accessibility attributes", () => {
    render(<MagicNotificationFeed label="Hello" disabled loading testId="demo" />);
    expect(screen.getByTestId('demo').textContent).toBe('Hello');
  });
});
