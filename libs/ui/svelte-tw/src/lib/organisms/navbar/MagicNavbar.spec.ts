import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import MagicNavbar from './MagicNavbar.svelte';

describe('MagicNavbar', () => {
  it("renders label and forwards ARIA/data attributes", () => {
    render(MagicNavbar, { props: { label: 'Hello', variant: 'tonal', loading: true } });
    const el = screen.getByText('Hello').closest('div');
    expect(el?.getAttribute('data-variant')).toBe('tonal');
    expect(el?.getAttribute('aria-busy')).toBe('true');
  });
});
