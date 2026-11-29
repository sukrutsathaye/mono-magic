import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicTabs from './MagicTabs.svelte';

describe('MagicTabs', () => {
  const items = [
    { id: 'tab1', label: 'General', content: 'General settings', badgeContent: 3 },
    { id: 'tab2', label: 'Security', content: 'Security settings' },
    { id: 'tab3', label: 'Billing', content: 'Billing settings', disabled: true },
  ];

  it('switches active tab and fires ontabchange', async () => {
    const ontabchange = vi.fn();
    render(MagicTabs, {
      props: { items, defaultActiveTabId: 'tab1', ontabchange },
    });

    expect(screen.getByTestId('magic-tabs-panel-tab1')).toBeVisible();
    await fireEvent.click(screen.getByTestId('magic-tabs-tab-tab2'));
    expect(ontabchange).toHaveBeenCalledWith('tab2', items[1]);
    expect(screen.getByTestId('magic-tabs-panel-tab2')).toBeVisible();
  });
});
