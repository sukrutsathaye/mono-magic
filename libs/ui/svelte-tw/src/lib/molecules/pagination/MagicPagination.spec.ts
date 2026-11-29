import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import MagicPagination from './MagicPagination.svelte';

describe('MagicPagination', () => {
  it("renders label and forwards ARIA/data attributes", () => {
    render(MagicPagination, { props: { label: 'Hello', variant: 'tonal', loading: true } });
    const el = screen.getByText('Hello').closest('div');
    expect(el?.getAttribute('data-variant')).toBe('tonal');
    expect(el?.getAttribute('aria-busy')).toBe('true');
  });
});
