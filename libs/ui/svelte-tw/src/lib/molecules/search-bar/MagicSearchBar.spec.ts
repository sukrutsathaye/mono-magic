import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicSearchBar from './MagicSearchBar.svelte';

describe('MagicSearchBar', () => {
  it('updates query, submits search, and clears input', async () => {
    const onquerychange = vi.fn();
    const onsearch = vi.fn();
    const onclear = vi.fn();

    render(MagicSearchBar, {
      props: {
        label: 'Search components',
        placeholder: 'Type keyword...',
        submitLabel: 'Go',
        onquerychange,
        onsearch,
        onclear,
      },
    });

    const input = screen.getByTestId('magic-search-bar-input-input') as HTMLInputElement;
    await fireEvent.input(input, { target: { value: 'dialog' } });
    expect(onquerychange).toHaveBeenCalledWith('dialog');

    await fireEvent.submit(screen.getByRole('search'));
    expect(onsearch).toHaveBeenCalledWith('dialog');

    await fireEvent.click(screen.getByTestId('magic-search-bar-clear'));
    expect(onclear).toHaveBeenCalledTimes(1);
    expect(input.value).toBe('');
  });

  it('blocks submit when disabled', async () => {
    const onsearch = vi.fn();
    render(MagicSearchBar, {
      props: { disabled: true, query: 'locked', onsearch },
    });

    await fireEvent.submit(screen.getByRole('search'));
    expect(onsearch).not.toHaveBeenCalled();
  });
});
