import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import MagicShowcaseCatalog from './MagicShowcaseCatalog.svelte';

describe('MagicShowcaseCatalog', () => {
  it("renders label and forwards ARIA/data attributes", () => {
    render(MagicShowcaseCatalog, { props: { label: 'Hello', variant: 'tonal', loading: true } });
    const el = screen.getByText('Hello').closest('div');
    expect(el?.getAttribute('data-variant')).toBe('tonal');
    expect(el?.getAttribute('aria-busy')).toBe('true');
  });
});
