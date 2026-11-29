import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import MagicRating from './MagicRating.svelte';

describe('MagicRating', () => {
  it("renders label and forwards ARIA/data attributes", () => {
    render(MagicRating, { props: { label: 'Hello', variant: 'tonal', loading: true } });
    const el = screen.getByText('Hello').closest('div');
    expect(el?.getAttribute('data-variant')).toBe('tonal');
    expect(el?.getAttribute('aria-busy')).toBe('true');
  });
});
