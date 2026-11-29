import { describe, expect, it } from 'vitest';
import { MagicDataTable } from './data-table';

describe('MagicDataTable', () => {
  it("returns React Native Paper element", () => {
    expect(MagicDataTable({ label: 'Paper' })).toBeTruthy();
  });
});
