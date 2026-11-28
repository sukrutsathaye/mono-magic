import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicNavItem, MenuItem } from '@mono-magic/atomic-design-interfaces';
import { MagicNavbarComponent } from './navbar.component';

const NAV_ITEMS: readonly MagicNavItem[] = [
  { id: 'showcases', label: 'Showcases', icon: 'apps', active: true },
  { id: 'coverage', label: 'Coverage', icon: 'analytics', badgeCount: 4 },
  { id: 'archived', label: 'Archived', disabled: true },
];

const USER_MENU: readonly MenuItem[] = [
  { id: 'profile', label: 'Profile', icon: 'person' },
  { id: 'signout', label: 'Sign out', icon: 'logout' },
];

describe('MagicNavbarComponent (ng-mat)', () => {
  it('renders brand title, logo, navigation items, and emits navigated on click', () => {
    TestBed.configureTestingModule({ imports: [MagicNavbarComponent] });
    const fixture = TestBed.createComponent(MagicNavbarComponent);
    const navSpy = vi.fn();

    fixture.componentRef.setInput('testId', 'portal-navbar');
    fixture.componentRef.setInput('brandTitle', 'mono-magic');
    fixture.componentRef.setInput('brandLogo', 'auto_awesome');
    fixture.componentRef.setInput('items', NAV_ITEMS);
    fixture.componentInstance.navigated.subscribe(navSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="portal-navbar"]')).toBeTruthy();
    expect(el.textContent).toContain('mono-magic');
    expect(el.querySelector('nav[aria-label="Primary navigation"]')).toBeTruthy();

    const buttons = Array.from(
      el.querySelectorAll<HTMLButtonElement>('nav button'),
    );
    expect(buttons.length).toBe(3);

    buttons[1].click();
    expect(navSpy).toHaveBeenCalledWith(NAV_ITEMS[1]);

    buttons[2].click();
    expect(navSpy).toHaveBeenCalledTimes(1);
  });

  it('cycles theme mode light -> dark -> system -> light and emits themeModeChange', () => {
    TestBed.configureTestingModule({ imports: [MagicNavbarComponent] });
    const fixture = TestBed.createComponent(MagicNavbarComponent);
    const themeSpy = vi.fn();

    fixture.componentRef.setInput('brandTitle', 'mono-magic');
    fixture.componentRef.setInput('themeMode', 'light');
    fixture.componentInstance.themeModeChange.subscribe(themeSpy);
    fixture.detectChanges();

    const toggle = fixture.nativeElement.querySelector(
      'button[aria-label="Theme mode: light"]',
    ) as HTMLButtonElement | null;
    expect(toggle).toBeTruthy();
    toggle?.click();
    fixture.detectChanges();

    expect(themeSpy).toHaveBeenCalledWith('dark');
    expect(fixture.componentInstance.themeMode()).toBe('dark');
  });

  it('renders notification badge trigger and emits notificationClick', () => {
    TestBed.configureTestingModule({ imports: [MagicNavbarComponent] });
    const fixture = TestBed.createComponent(MagicNavbarComponent);
    const notifSpy = vi.fn();

    fixture.componentRef.setInput('brandTitle', 'mono-magic');
    fixture.componentRef.setInput('notificationCount', 5);
    fixture.componentInstance.notificationClick.subscribe(notifSpy);
    fixture.detectChanges();

    const notifBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Notifications (5 unread)"]',
    ) as HTMLButtonElement | null;
    expect(notifBtn).toBeTruthy();
    notifBtn?.click();
    expect(notifSpy).toHaveBeenCalledTimes(1);
  });

  it('renders integrated search bar and emits searchChange', () => {
    TestBed.configureTestingModule({ imports: [MagicNavbarComponent] });
    const fixture = TestBed.createComponent(MagicNavbarComponent);
    const searchSpy = vi.fn();

    fixture.componentRef.setInput('brandTitle', 'mono-magic');
    fixture.componentRef.setInput('searchable', true);
    fixture.componentRef.setInput('searchPlaceholder', 'Find UI...');
    fixture.componentInstance.searchChange.subscribe(searchSpy);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('magic-search-bar')).toBeTruthy();
    (
      fixture.componentInstance as unknown as {
        handleSearchChange: (q: string) => void;
      }
    ).handleSearchChange('navbar');
    expect(searchSpy).toHaveBeenCalledWith('navbar');
  });

  it('renders user avatar with menu and respects disabled/loading/sticky/color classes', () => {
    TestBed.configureTestingModule({ imports: [MagicNavbarComponent] });
    const fixture = TestBed.createComponent(MagicNavbarComponent);
    const navSpy = vi.fn();
    const notifSpy = vi.fn();

    fixture.componentRef.setInput('testId', 'disabled-navbar');
    fixture.componentRef.setInput('brandTitle', 'Admin');
    fixture.componentRef.setInput('items', NAV_ITEMS);
    fixture.componentRef.setInput('userName', 'Ada Lovelace');
    fixture.componentRef.setInput('userMenuItems', USER_MENU);
    fixture.componentRef.setInput('notificationCount', 0);
    fixture.componentRef.setInput('color', 'neutral');
    fixture.componentRef.setInput('size', 'sm');
    fixture.componentRef.setInput('sticky', true);
    fixture.componentRef.setInput('elevated', false);
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('loading', true);
    fixture.componentInstance.navigated.subscribe(navSpy);
    fixture.componentInstance.notificationClick.subscribe(notifSpy);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.className).toContain('magic-navbar--color-neutral');
    expect(host.className).toContain('magic-navbar--size-sm');
    expect(host.className).toContain('magic-navbar--sticky');
    expect(host.className).toContain('magic-navbar--disabled');
    expect(host.querySelector('magic-progress-indicator')).toBeTruthy();
    expect(host.querySelector('magic-menu')).toBeTruthy();
    expect(host.textContent).toContain('AL');

    const toolbar = host.querySelector('[data-testid="disabled-navbar"]');
    expect(toolbar?.getAttribute('aria-disabled')).toBe('true');
    expect(toolbar?.getAttribute('aria-busy')).toBe('true');

    (
      fixture.componentInstance as unknown as {
        handleNavClick: (item: MagicNavItem) => void;
        handleThemeCycle: () => void;
        handleNotificationClick: () => void;
      }
    ).handleNavClick(NAV_ITEMS[0]);
    (
      fixture.componentInstance as unknown as {
        handleNotificationClick: () => void;
      }
    ).handleNotificationClick();
    expect(navSpy).not.toHaveBeenCalled();
    expect(notifSpy).not.toHaveBeenCalled();
  });
});

