import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Text } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MagicNavItem, MenuItem } from '@mono-magic/atomic-design-interfaces';
import { MagicPaperProvider } from '../../theme/paper-theme';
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

function renderWithPaper(ui: React.ReactElement) {
  return render(<MagicPaperProvider palette="azure-blue">{ui}</MagicPaperProvider>);
}

describe('MagicNavbar (rn-paper)', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders brand title, logo, navigation items, and invokes onNavigate', () => {
    const onNavigate = vi.fn();
    renderWithPaper(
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
    expect(screen.getByText('4')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Coverage' }));
    expect(onNavigate).toHaveBeenCalledWith(NAV_ITEMS[1]);

    fireEvent.click(screen.getByRole('button', { name: 'Archived' }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('supports integrated search bar and cycles theme mode', () => {
    const onSearchChange = vi.fn();
    const onThemeModeChange = vi.fn();
    renderWithPaper(
      <MagicNavbar
        brandTitle="mono-magic"
        searchable
        searchPlaceholder="Find components..."
        onSearchChange={onSearchChange}
        themeMode="light"
        onThemeModeChange={onThemeModeChange}
      />,
    );

    const input = screen.getByPlaceholderText('Find components...');
    fireEvent.change(input, { target: { value: 'navbar' } });
    expect(onSearchChange).toHaveBeenCalledWith('navbar');

    fireEvent.click(screen.getByRole('button', { name: 'Theme mode: light' }));
    expect(onThemeModeChange).toHaveBeenCalledWith('dark');
  });

  it('renders notification trigger with badge and user avatar/menu', () => {
    const onNotificationClick = vi.fn();
    renderWithPaper(
      <MagicNavbar
        brandTitle="mono-magic"
        notificationCount={6}
        onNotificationClick={onNotificationClick}
        userName="Ada Lovelace"
        userMenuItems={USER_MENU}
      />,
    );

    expect(screen.getByText('6')).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: 'Notifications (6 unread)' }),
    );
    expect(onNotificationClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('AL')).toBeTruthy();
  });

  it('respects disabled, loading, sticky, non-elevated, neutral color, and custom slots', () => {
    const onNavigate = vi.fn();
    const onNotificationClick = vi.fn();
    renderWithPaper(
      <MagicNavbar
        testId="disabled-navbar"
        brandTitle="Disabled"
        brandLogo={<Text testID="custom-logo">LOGO</Text>}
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
        actionsSlot={<Text testID="extra-slot">Beta</Text>}
      />,
    );

    expect(screen.getByTestId('disabled-navbar')).toBeTruthy();
    expect(screen.getByTestId('custom-logo')).toBeTruthy();
    expect(screen.getByTestId('extra-slot')).toBeTruthy();
    expect(screen.getByText('GH')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Showcases' }));
    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(onNavigate).not.toHaveBeenCalled();
    expect(onNotificationClick).not.toHaveBeenCalled();
  });

  it('delivers MagicNavItem.href through onNavigate for router integration', () => {
    const onNavigate = vi.fn();
    const linkedItems: readonly MagicNavItem[] = [
      { id: 'showcases', label: 'Showcases', href: '#/showcases', active: true },
      { id: 'coverage', label: 'Coverage', href: '#/coverage' },
    ];

    renderWithPaper(
      <MagicNavbar
        brandTitle="mono-magic"
        items={linkedItems}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Coverage' }));
    expect(onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'coverage', href: '#/coverage' }),
    );
  });
});


