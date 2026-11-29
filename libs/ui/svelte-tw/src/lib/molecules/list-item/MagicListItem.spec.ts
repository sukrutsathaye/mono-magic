import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicListItem from './MagicListItem.svelte';

describe('MagicListItem', () => {
  it('renders primary/secondary text, avatar, badge, and toggles selection via click and keyboard', async () => {
    const onclick = vi.fn();
    render(MagicListItem, {
      props: {
        primaryText: 'Notifications',
        secondaryText: 'Manage alerts',
        overlineText: 'Settings',
        leadingAvatarText: 'NT',
        trailingBadge: 4,
        trailingText: 'On',
        trailingIcon: '›',
        selectable: true,
        divider: true,
        dense: true,
        appearance: 'outlined',
        onclick,
      },
    });

    const item = screen.getByTestId('magic-list-item');
    expect(item).toHaveAttribute('role', 'option');
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('On')).toBeInTheDocument();

    await fireEvent.click(item);
    expect(item).toHaveAttribute('data-selected', 'true');
    expect(onclick).toHaveBeenCalledTimes(1);

    await fireEvent.keyDown(item, { key: 'Enter' });
    expect(item).toHaveAttribute('data-selected', 'false');
    expect(onclick).toHaveBeenCalledTimes(2);

    await fireEvent.keyDown(item, { key: ' ' });
    expect(item).toHaveAttribute('data-selected', 'true');
    expect(onclick).toHaveBeenCalledTimes(3);
  });

  it('supports interactive button role, leadingIcon, and disabled guard', async () => {
    const onclick = vi.fn();
    render(MagicListItem, {
      props: {
        testId: 'interactive-item',
        primaryText: 'Archive',
        leadingIcon: '📦',
        interactive: true,
        appearance: 'filled',
        onclick,
      },
    });

    const item = screen.getByTestId('interactive-item');
    expect(item).toHaveAttribute('role', 'button');
    expect(screen.getByTestId('interactive-item-leading-icon')).toHaveTextContent('📦');
    await fireEvent.click(item);
    expect(onclick).toHaveBeenCalledTimes(1);

    const disabledClick = vi.fn();
    render(MagicListItem, {
      props: {
        testId: 'disabled-item',
        primaryText: 'Locked',
        disabled: true,
        onclick: disabledClick,
      },
    });
    const disabledItem = screen.getByTestId('disabled-item');
    expect(disabledItem).toHaveAttribute('role', 'listitem');
    await fireEvent.click(disabledItem);
    expect(disabledClick).not.toHaveBeenCalled();
  });
});
