import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatToolbar } from '@angular/material/toolbar';
import {
  NAVBAR_THEME_MODES,
  type AtomicSize,
  type ColorIntent,
  type MagicNavItem,
  type MagicThemeMode,
  type MenuItem,
  type NavbarOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { MagicBadgeComponent } from '../../atoms/badge/badge.component';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicAvatarComponent } from '../../molecules/avatar/avatar.component';
import {
  MagicMenuComponent,
  MagicMenuTriggerDirective,
} from '../../molecules/menu/menu.component';
import { MagicSearchBarComponent } from '../../molecules/search-bar/search-bar.component';

export type { MagicNavItem, MagicThemeMode };

type NavbarSignalInputs = Omit<
  NavbarOrganismProps,
  | 'onSearchChange'
  | 'onThemeModeChange'
  | 'onNavigate'
  | 'onNotificationClick'
  | 'onUserMenuSelect'
>;

const THEME_MODE_ICONS: Record<MagicThemeMode, string> = {
  light: 'light_mode',
  dark: 'dark_mode',
  system: 'brightness_auto',
};

/**
 * Angular 22 Material 3 standalone implementation of `MagicNavbarComponent` (Organism).
 *
 * Composes `MatToolbar` with `MagicButtonComponent`, `MagicBadgeComponent`,
 * `MagicSearchBarComponent`, `MagicAvatarComponent`, `MagicMenuComponent`,
 * and `MagicProgressIndicatorComponent`.
 */
@Component({
  selector: 'magic-navbar',
  imports: [
    MatToolbar,
    MatIcon,
    MagicButtonComponent,
    MagicBadgeComponent,
    MagicProgressIndicatorComponent,
    MagicSearchBarComponent,
    MagicAvatarComponent,
    MagicMenuComponent,
    MagicMenuTriggerDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      :host(.magic-navbar--sticky) {
        position: sticky;
        top: 0;
        z-index: 100;
      }
      .magic-navbar-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding: 0 16px;
        background: var(--mat-sys-primary, #1976d2);
        color: var(--mat-sys-on-primary, #ffffff);
      }
      :host(.magic-navbar--color-neutral) .magic-navbar-toolbar {
        background: var(--mat-sys-surface, #ffffff);
        color: var(--mat-sys-on-surface, #1c1b1f);
        border-bottom: 1px solid var(--mat-sys-outline-variant, #cac4d0);
      }
      :host(.magic-navbar--color-secondary) .magic-navbar-toolbar {
        background: var(--mat-sys-secondary, #625b71);
        color: var(--mat-sys-on-secondary, #ffffff);
      }
      :host(.magic-navbar--color-tertiary) .magic-navbar-toolbar {
        background: var(--mat-sys-tertiary, #7d5260);
        color: var(--mat-sys-on-tertiary, #ffffff);
      }
      :host(.magic-navbar--color-error) .magic-navbar-toolbar {
        background: var(--mat-sys-error, #b3261e);
        color: var(--mat-sys-on-error, #ffffff);
      }
      :host(.magic-navbar--color-success) .magic-navbar-toolbar {
        background: #2e7d32;
        color: #ffffff;
      }
      :host(.magic-navbar--color-warning) .magic-navbar-toolbar {
        background: #ed6c02;
        color: #ffffff;
      }
      :host(.magic-navbar--elevated) .magic-navbar-toolbar {
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.16);
      }
      :host(.magic-navbar--size-xs) .magic-navbar-toolbar {
        min-height: 44px;
      }
      :host(.magic-navbar--size-sm) .magic-navbar-toolbar {
        min-height: 52px;
      }
      :host(.magic-navbar--size-md) .magic-navbar-toolbar {
        min-height: 64px;
      }
      :host(.magic-navbar--size-lg) .magic-navbar-toolbar {
        min-height: 72px;
      }
      :host(.magic-navbar--size-xl) .magic-navbar-toolbar {
        min-height: 80px;
      }
      .magic-navbar-brand {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
        font-size: 1.125rem;
      }
      .magic-navbar-nav {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .magic-navbar-actions {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
      }
      .magic-navbar-search {
        min-width: 180px;
        background: var(--mat-sys-surface, #ffffff);
        color: var(--mat-sys-on-surface, #1c1b1f);
        border-radius: 6px;
        padding: 2px 6px;
      }
    `,
  ],
  template: `
    <mat-toolbar
      class="magic-navbar-toolbar"
      role="banner"
      [attr.id]="id() || null"
      [attr.data-testid]="testId() || null"
      [attr.aria-disabled]="disabled() || null"
      [attr.aria-busy]="loading() || null"
    >
      <div class="magic-navbar-brand">
        @if (brandLogoString()) {
          <mat-icon aria-hidden="true">{{ brandLogoString() }}</mat-icon>
        }
        <ng-content select="[magicNavbarBrand]" />
        @if (brandTitle()) {
          <span class="magic-navbar-title">{{ brandTitle() }}</span>
        }
      </div>

      @if (items().length > 0) {
        <nav
          class="magic-navbar-nav"
          [attr.aria-label]="ariaLabel() || 'Primary navigation'"
        >
          @for (item of items(); track item.id) {
            @if (item.badgeCount && item.badgeCount > 0) {
              <magic-badge [content]="item.badgeCount" color="error" size="sm">
                <magic-button
                  [label]="item.label"
                  [leadingIcon]="item.icon"
                  [variant]="item.active ? 'tonal' : 'text'"
                  [color]="color() === 'neutral' ? 'primary' : color()"
                  size="sm"
                  [disabled]="disabled() || !!item.disabled"
                  [ariaLabel]="item.label"
                  [attr.aria-current]="item.active ? 'page' : null"
                  (clicked)="handleNavClick(item)"
                />
              </magic-badge>
            } @else {
              <magic-button
                [label]="item.label"
                [leadingIcon]="item.icon"
                [variant]="item.active ? 'tonal' : 'text'"
                [color]="color() === 'neutral' ? 'primary' : color()"
                size="sm"
                [disabled]="disabled() || !!item.disabled"
                [ariaLabel]="item.label"
                [attr.aria-current]="item.active ? 'page' : null"
                (clicked)="handleNavClick(item)"
              />
            }
          }
        </nav>
      }

      <div class="magic-navbar-actions">
        @if (searchable()) {
          <div class="magic-navbar-search">
            <magic-search-bar
              [query]="searchQuery()"
              [placeholder]="searchPlaceholder()"
              label="Search navigation"
              submitLabel="Go"
              size="sm"
              [disabled]="disabled()"
              (queryChange)="handleSearchChange($event)"
              (searched)="handleSearchChange($event)"
            />
          </div>
        }

        @if (loading()) {
          <magic-progress-indicator
            type="spinner"
            mode="indeterminate"
            size="xs"
            [color]="color() === 'neutral' ? 'primary' : 'neutral'"
            ariaLabel="Loading"
          />
        }

        @if (showThemeSwitcher()) {
          <magic-button
            kind="icon"
            variant="text"
            [leadingIcon]="themeModeIcon()"
            size="sm"
            [disabled]="disabled()"
            [ariaLabel]="'Theme mode: ' + resolvedThemeMode()"
            (clicked)="handleThemeCycle()"
          />
        }

        @if (showNotifications()) {
          <magic-badge
            [content]="notificationCount() && notificationCount()! > 0 ? notificationCount() : undefined"
            [hidden]="!notificationCount() || notificationCount()! <= 0"
            color="error"
            size="sm"
          >
            <magic-button
              kind="icon"
              variant="text"
              leadingIcon="notifications"
              size="sm"
              [disabled]="disabled()"
              [ariaLabel]="notificationAriaLabel()"
              (clicked)="handleNotificationClick()"
            />
          </magic-badge>
        }

        @if (showUserSection()) {
          @if (userMenuItems().length > 0) {
            <magic-menu
              [items]="userMenuItems()"
              [triggerLabel]="userName() || 'User menu'"
              [disabled]="disabled()"
              (itemSelected)="userMenuSelect.emit($event)"
            >
              <span magicMenuTrigger>
                <magic-avatar
                  [name]="userName()"
                  [src]="userAvatarSrc()"
                  size="sm"
                  color="secondary"
                />
              </span>
            </magic-menu>
          } @else {
            <magic-avatar
              [name]="userName()"
              [src]="userAvatarSrc()"
              size="sm"
              color="secondary"
            />
          }
        }

        <ng-content select="[magicNavbarActions]" />
      </div>
    </mat-toolbar>
  `,
})
export class MagicNavbarComponent implements SignalProps<NavbarSignalInputs> {
  readonly id = input<string>();
  readonly testId = input<string>();
  readonly ariaLabel = input<string>();
  readonly brandTitle = input<string>();
  readonly brandLogo = input<unknown>();
  readonly items = input<readonly MagicNavItem[]>([]);
  readonly searchable = input<boolean>(false);
  readonly searchQuery = model<string>('');
  readonly searchPlaceholder = input<string>('Search...');
  readonly themeMode = model<MagicThemeMode | undefined>(undefined);
  readonly sticky = input<boolean>(false);
  readonly elevated = input<boolean>(true);
  readonly notificationCount = input<number | undefined>(undefined);
  readonly userName = input<string>();
  readonly userAvatarSrc = input<string>();
  readonly userMenuItems = input<readonly MenuItem[]>([]);
  readonly color = input<ColorIntent>('primary');
  readonly size = input<AtomicSize>('md');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);

  readonly navigated = output<MagicNavItem>();
  readonly searchChange = output<string>();
  readonly themeModeChange = output<MagicThemeMode>();
  readonly notificationClick = output<void>();
  readonly userMenuSelect = output<MenuItem>();

  protected readonly brandLogoString = computed(() => {
    const logo = this.brandLogo();
    return typeof logo === 'string' && logo.trim().length > 0
      ? logo.trim()
      : undefined;
  });

  protected readonly resolvedThemeMode = computed<MagicThemeMode>(
    () => this.themeMode() ?? 'system',
  );

  protected readonly themeModeIcon = computed(
    () => THEME_MODE_ICONS[this.resolvedThemeMode()],
  );

  protected readonly showThemeSwitcher = computed(
    () => this.themeMode() !== undefined,
  );

  protected readonly showNotifications = computed(
    () => this.notificationCount() !== undefined,
  );

  protected readonly showUserSection = computed(
    () =>
      Boolean(this.userName()) ||
      Boolean(this.userAvatarSrc()) ||
      this.userMenuItems().length > 0,
  );

  protected readonly notificationAriaLabel = computed(() => {
    const count = this.notificationCount();
    return count && count > 0
      ? `Notifications (${count} unread)`
      : 'Notifications';
  });

  protected readonly hostClasses = computed(() =>
    [
      'magic-navbar',
      `magic-navbar--color-${this.color()}`,
      `magic-navbar--size-${this.size()}`,
      this.sticky() ? 'magic-navbar--sticky' : '',
      this.elevated() ? 'magic-navbar--elevated' : '',
      this.disabled() ? 'magic-navbar--disabled' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected handleNavClick(item: MagicNavItem): void {
    if (this.disabled() || item.disabled) {
      return;
    }
    this.navigated.emit(item);
  }

  protected handleSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.searchChange.emit(query);
  }

  protected handleThemeCycle(): void {
    if (this.disabled()) {
      return;
    }
    const current = this.resolvedThemeMode();
    const next =
      NAVBAR_THEME_MODES[
        (NAVBAR_THEME_MODES.indexOf(current) + 1) % NAVBAR_THEME_MODES.length
      ];
    this.themeMode.set(next);
    this.themeModeChange.emit(next);
  }

  protected handleNotificationClick(): void {
    if (this.disabled()) {
      return;
    }
    this.notificationClick.emit();
  }
}

