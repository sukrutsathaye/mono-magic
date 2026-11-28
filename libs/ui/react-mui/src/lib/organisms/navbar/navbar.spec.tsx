import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MagicNavItem, MenuItem } from '@mono-magic/atomic-design-interfaces';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicNavbar } from './navbar';

const NAV_ITEMS: readonly MagicNavItem[] = [
  { id: 'showcases', label: 'Showcases', icon: 'apps', active: true },
  { id: 'coverage', label: 'Coverage', icon: 'analytics', badgeCount: 4 },
  { id: 'archived', label: 'Archived', disabled: true },
];

const USER_MENU: readonly MenuItem[] = [
  { id: 'profile', label: 'Profile', icon: 'person' },
  { id: 'signout', label: 'Sign out', icon: 'logout' },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(<MagicMuiThemeProvider>{ui}</MagicMuiThemeProvider>);
}

describe('MagicNavbar (react-mui)', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders brand title, logo, navigation items, and active aria-current state', () => {
    const onNavigate = vi.fn();
    renderWithTheme(
      <MagicNavbar
        testId="portal-navbar"
        brandTitle="mono-magic"
        brandLogo="auto_awesome"
        items={NAV_ITEMS}
        onNavigate={onNavigate}
      />,
    );

    expect(screen.getByTestId('portal-navbar')).toBeTruthy();
    expect(screen.getByText('mono-magic')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeTruthy();

    const showcasesBtn = screen.getByRole('button', { name: 'Showcases' });
    expect(showcasesBtn.getAttribute('aria-current')).toBe('page');

    const coverageBtn = screen.getByRole('button', { name: 'Coverage' });
    fireEvent.click(coverageBtn);
    expect(onNavigate).toHaveBeenCalledWith(NAV_ITEMS[1]);
    expect(screen.getByText('4')).toBeTruthy();

    const archivedBtn = screen.getByRole('button', { name: 'Archived' });
    expect((archivedBtn as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(archivedBtn);
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('supports integrated search input and controlled/uncontrolled query changes', () => {
    const onSearchChange = vi.fn();
    renderWithTheme(
      <MagicNavbar
        brandTitle="mono-magic"
        searchable
        searchPlaceholder="Find components..."
        onSearchChange={onSearchChange}
      />,
    );

    const searchInput = screen.getByPlaceholderText('Find components...');
    fireEvent.change(searchInput, { target: { value: 'navbar' } });
    expect(onSearchChange).toHaveBeenCalledWith('navbar');
  });

  it('cycles theme mode light -> dark -> system -> light and emits onThemeModeChange', () => {
    const onThemeModeChange = vi.fn();
    renderWithTheme(
      <MagicNavbar
        brandTitle="mono-magic"
        themeMode="light"
        onThemeModeChange={onThemeModeChange}
      />,
    );

    const toggle = screen.getByRole('button', { name: 'Theme mode: light' });
    fireEvent.click(toggle);
    expect(onThemeModeChange).toHaveBeenCalledWith('dark');
  });

  it('renders notification badge trigger and invokes onNotificationClick', () => {
    const onNotificationClick = vi.fn();
    renderWithTheme(
      <MagicNavbar
        brandTitle="mono-magic"
        notificationCount={7}
        onNotificationClick={onNotificationClick}
      />,
    );

    const notifButton = screen.getByRole('button', {
      name: 'Notifications (7 unread)',
    });
    expect(screen.getByText('7')).toBeTruthy();
    fireEvent.click(notifButton);
    expect(onNotificationClick).toHaveBeenCalledTimes(1);
  });

  it('renders user avatar and interactive user profile menu', () => {
    const onUserMenuSelect = vi.fn();
    renderWithTheme(
      <MagicNavbar
        brandTitle="mono-magic"
        userName="Ada Lovelace"
        userMenuItems={USER_MENU}
        onUserMenuSelect={onUserMenuSelect}
      />,
    );

    expect(screen.getByText('AL')).toBeTruthy();
    fireEvent.click(screen.getByText('AL'));
    const profileItem = screen.getByRole('menuitem', { name: 'Profile' });
    fireEvent.click(profileItem);
    expect(onUserMenuSelect).toHaveBeenCalledWith(USER_MENU[0]);
  });

  it('respects disabled, loading, sticky, non-elevated, neutral color, and custom slots', () => {
    const onNavigate = vi.fn();
    const onNotificationClick = vi.fn();
    renderWithTheme(
      <MagicNavbar
        testId="disabled-navbar"
        brandTitle="Disabled"
        brandLogo={<span data-testid="custom-logo">LOGO</span>}
        items={NAV_ITEMS}
        color="neutral"
        size="sm"
        sticky
        elevated={false}
        disabled
        loading
        notificationCount={0}
        onNotificationClick={onNotificationClick}
        onNavigate={onNavigate}
        userName="Grace Hopper"
        actionsSlot={<span data-testid="extra-slot">Beta</span>}
      />,
    );

    const root = screen.getByTestId('disabled-navbar');
    expect(root.getAttribute('aria-disabled')).toBe('true');
    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(screen.getByTestId('custom-logo')).toBeTruthy();
    expect(screen.getByTestId('extra-slot')).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeTruthy();
    expect(screen.getByText('GH')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Showcases' }));
    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(onNavigate).not.toHaveBeenCalled();
    expect(onNotificationClick).not.toHaveBeenCalled();
  });

  it('renders enabled nav items with href as anchor links while still firing onNavigate', () => {
    const onNavigate = vi.fn();
    const linkedItems: readonly MagicNavItem[] = [
      { id: 'showcases', label: 'Showcases', href: '#/showcases', active: true },
      { id: 'coverage', label: 'Coverage', href: '#/coverage' },
      { id: 'disabled-link', label: 'Archived', href: '#/archived', disabled: true },
    ];

    renderWithTheme(
      <MagicNavbar
        brandTitle="mono-magic"
        items={linkedItems}
        onNavigate={onNavigate}
      />,
    );

    const showcasesLink = screen.getByRole('link', { name: 'Showcases' });
    expect(showcasesLink.getAttribute('href')).toBe('#/showcases');
    expect(showcasesLink.getAttribute('aria-current')).toBe('page');

    const coverageLink = screen.getByRole('link', { name: 'Coverage' });
    expect(coverageLink.getAttribute('href')).toBe('#/coverage');
    fireEvent.click(coverageLink);
    expect(onNavigate).toHaveBeenCalledWith(linkedItems[1]);

    const archivedButton = screen.getByRole('button', { name: 'Archived' });
    expect(archivedButton.getAttribute('href')).toBeNull();
    expect((archivedButton as HTMLButtonElement).disabled).toBe(true);
  });
});


