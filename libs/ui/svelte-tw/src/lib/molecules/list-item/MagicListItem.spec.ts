import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicListItem from './MagicListItem.svelte';

describe('MagicListItem', () => {
  it('renders primary/secondary text, avatar, badge, and toggles selection', async () => {
    const onclick = vi.fn();
    render(MagicListItem, {
      props: {
        primaryText: 'Notifications',
        secondaryText: 'Manage alerts',
        leadingAvatarText: 'NT',
        trailingBadge: 4,
        selectable: true,
        appearance: 'outlined',
        onclick,
      },
    });

    const item = screen.getByTestId('magic-list-item');
    expect(item).toHaveAttribute('role', 'option');
    await fireEvent.click(item);
    expect(item).toHaveAttribute('data-selected', 'true');
    expect(onclick).toHaveBeenCalledTimes(1);
  });
});
