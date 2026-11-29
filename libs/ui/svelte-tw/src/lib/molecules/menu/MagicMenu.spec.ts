import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicMenu from './MagicMenu.svelte';

describe('MagicMenu', () => {
  const items = [
    { id: 'edit', label: 'Edit', icon: '✏️' },
    { id: 'docs', label: 'Docs', link: 'https://example.com' },
    { id: 'del', label: 'Delete', disabled: true },
  ];

  it('opens menu on trigger click, selects item, and closes on Escape', async () => {
    const onitemclick = vi.fn();
    const onopenchange = vi.fn();

    render(MagicMenu, {
      props: {
        items,
        triggerLabel: 'Actions',
        hasBackdrop: true,
        onitemclick,
        onopenchange,
      },
    });

    const trigger = screen.getByTestId('magic-menu-trigger');
    await fireEvent.click(trigger);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(onopenchange).toHaveBeenCalledWith(true, 'click');

    await fireEvent.click(screen.getByTestId('magic-menu-item-0'));
    expect(onitemclick).toHaveBeenCalledWith(items[0], 0);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await fireEvent.click(trigger);
    await fireEvent.keyDown(screen.getByTestId('magic-menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('supports icon trigger and disabled state', async () => {
    render(MagicMenu, {
      props: {
        items,
        triggerType: 'icon',
        triggerIcon: '⋮',
        disabled: true,
      },
    });

    const trigger = screen.getByTestId('magic-menu-trigger');
    expect(trigger).toBeDisabled();
    await fireEvent.click(trigger);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
