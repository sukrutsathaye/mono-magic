import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import MagicNavbar from './MagicNavbar.svelte';

describe('MagicNavbar', () => {
  it('renders brand, link & button nav items, search, theme toggle, notifications, and user menu', async () => {
    const onNavigate = vi.fn();
    const onSearchChange = vi.fn();
    const onThemeModeChange = vi.fn();
    const onNotificationClick = vi.fn();
    const onUserMenuSelect = vi.fn();

    render(MagicNavbar, {
      props: {
        brandTitle: 'Mono-Magic',
        brandLogo: '✨',
        sticky: true,
        elevated: true,
        loading: true,
        items: [
          { id: 'docs', label: 'Docs', href: '#docs', icon: '📘', active: true, badgeCount: 1 },
          { id: 'api', label: 'API', icon: '⚡', badgeCount: 2 },
          { id: 'locked', label: 'Locked', disabled: true },
        ],
        searchable: true,
        themeMode: 'light',
        notificationCount: 3,
        userName: 'Ada',
        userMenuItems: [
          { id: 'profile', label: 'Profile' },
          { id: 'signout', label: 'Sign out' },
        ],
        onNavigate,
        onSearchChange,
        onThemeModeChange,
        onNotificationClick,
        onUserMenuSelect,
      },
    });

    expect(screen.getByText('Mono-Magic')).toBeInTheDocument();
    expect(screen.getByText('✨')).toBeInTheDocument();

    await fireEvent.click(screen.getByTestId('magic-navbar-item-docs'));
    await fireEvent.click(screen.getByTestId('magic-navbar-item-api'));
    expect(onNavigate).toHaveBeenCalledTimes(2);

    // Cycle theme: light -> dark -> system -> light
    const themeBtn = screen.getByTestId('magic-navbar-theme');
    await fireEvent.click(themeBtn);
    expect(onThemeModeChange).toHaveBeenCalledWith('dark');
    await fireEvent.click(themeBtn);
    expect(onThemeModeChange).toHaveBeenCalledWith('system');
    await fireEvent.click(themeBtn);
    expect(onThemeModeChange).toHaveBeenCalledWith('light');

    await fireEvent.click(screen.getByTestId('magic-navbar-notifications'));
    expect(onNotificationClick).toHaveBeenCalledTimes(1);

    // Search input & submit
    const searchInput = screen.getByPlaceholderText('Search...');
    await fireEvent.input(searchInput, { target: { value: 'button' } });
    expect(onSearchChange).toHaveBeenCalledWith('button');
    const form = searchInput.closest('form');
    if (form) {
      await fireEvent.submit(form);
    }

    // Open user menu and select item
    await fireEvent.click(screen.getByTestId('magic-navbar-user-menu-trigger'));
    await fireEvent.click(screen.getByText('Profile'));
    expect(onUserMenuSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'profile' }));
  });

  it('respects disabled state and renders standalone avatar without userMenuItems', async () => {
    const onThemeModeChange = vi.fn();
    render(MagicNavbar, {
      props: {
        testId: 'disabled-nav',
        disabled: true,
        elevated: false,
        themeMode: 'dark',
        notificationCount: 0,
        userName: 'Grace',
        items: [{ id: 'home', label: 'Home', href: '#home' }],
        onThemeModeChange,
      },
    });

    expect(screen.getByTestId('disabled-nav-avatar')).toBeInTheDocument();
    await fireEvent.click(screen.getByTestId('disabled-nav-theme'));
    expect(onThemeModeChange).not.toHaveBeenCalled();
  });
});
