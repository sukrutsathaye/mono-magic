import { describe, expect, it } from 'vitest';
import { MagicShowcaseCatalog } from './showcase-catalog';

describe('MagicShowcaseCatalog', () => {
  it("returns React Native Paper element", () => {
    expect(MagicShowcaseCatalog({ label: 'Paper' })).toBeTruthy();
  });
});
