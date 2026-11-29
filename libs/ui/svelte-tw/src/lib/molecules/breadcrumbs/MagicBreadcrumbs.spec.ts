import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicBreadcrumbs from './MagicBreadcrumbs.svelte';

describe('MagicBreadcrumbs', () => {
  const items = [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'libs', label: 'Libs', href: '/libs' },
    { id: 'ui', label: 'UI', href: '/libs/ui' },
    { id: 'svelte', label: 'Svelte', current: true },
  ];

  it('collapses middle items with maxItems and expands on ellipsis click', async () => {
    const onitemclick = vi.fn();
    render(MagicBreadcrumbs, {
      props: { items, maxItems: 2, onitemclick },
    });

    expect(screen.getByTestId('magic-breadcrumbs-ellipsis')).toBeInTheDocument();
    expect(screen.queryByTestId('magic-breadcrumbs-item-libs')).not.toBeInTheDocument();

    await fireEvent.click(screen.getByTestId('magic-breadcrumbs-ellipsis'));
    expect(screen.getByTestId('magic-breadcrumbs-item-libs')).toBeInTheDocument();

    await fireEvent.click(screen.getByTestId('magic-breadcrumbs-item-home'));
    expect(onitemclick).toHaveBeenCalledWith(items[0], 0);
  });
});
