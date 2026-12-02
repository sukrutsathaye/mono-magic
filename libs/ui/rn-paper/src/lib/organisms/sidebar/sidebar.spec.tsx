import { describe, expect, it } from 'vitest';
import { MagicSidebar } from './sidebar';

describe('MagicSidebar', () => {
  it("returns React Native Paper element", () => {
    expect(MagicSidebar({ label: 'Paper' })).toBeTruthy();
  });
});
