import { describe, expect, it } from 'vitest';
import { MagicNavbar } from './navbar';

describe('MagicNavbar', () => {
  it("returns React Native Paper element", () => {
    expect(MagicNavbar({ label: 'Paper' })).toBeTruthy();
  });
});
