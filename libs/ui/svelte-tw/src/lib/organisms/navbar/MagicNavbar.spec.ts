import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicNavbar from './MagicNavbar.svelte';

describe('MagicNavbar', () => {
  it('renders brand, nav items, search, theme toggle, notifications, and user menu', async () => {
    const onNavigate = vi.fn();
    const onThemeModeChange = vi.fn();
    const onNotificationClick = vi.fn();

    render(MagicNavbar, {
      props: {
        brandTitle: 'Mono-Magic',
        items: [
          { id: 'docs', label: 'Docs', active: true },
          { id: 'api', label: 'API', badgeCount: 2 },
        ],
        searchable: true,
        themeMode: 'light',
        notificationCount: 3,
        userName: 'Ada',
        onNavigate,
        onThemeModeChange,
        onNotificationClick,
      },
    });

    expect(screen.getByText('Mono-Magic')).toBeInTheDocument();
    await fireEvent.click(screen.getByTestId('magic-navbar-item-api'));
    expect(onNavigate).toHaveBeenCalledTimes(1);

    await fireEvent.click(screen.getByTestId('magic-navbar-theme'));
    expect(onThemeModeChange).toHaveBeenCalledWith('dark');

    await fireEvent.click(screen.getByTestId('magic-navbar-notifications'));
    expect(onNotificationClick).toHaveBeenCalledTimes(1);
  });
});
