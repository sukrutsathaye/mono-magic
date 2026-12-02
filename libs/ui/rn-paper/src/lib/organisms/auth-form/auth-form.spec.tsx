import { describe, expect, it } from 'vitest';
import { MagicAuthForm } from './auth-form';

describe('MagicAuthForm', () => {
  it("returns React Native Paper element", () => {
    expect(MagicAuthForm({ label: 'Paper' })).toBeTruthy();
  });
});
