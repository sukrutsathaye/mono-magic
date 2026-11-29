import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicRating from './MagicRating.svelte';

describe('MagicRating', () => {
  it('selects rating star and displays value + reviewCount', async () => {
    const onchange = vi.fn();
    render(MagicRating, {
      props: { defaultValue: 3, showValue: true, reviewCount: 42, onchange },
    });

    expect(screen.getByTestId('magic-rating-value')).toHaveTextContent('3');
    expect(screen.getByTestId('magic-rating-count')).toHaveTextContent('(42)');

    await fireEvent.click(screen.getByTestId('magic-rating-star-5'));
    expect(onchange).toHaveBeenCalledWith(5);
  });
});
