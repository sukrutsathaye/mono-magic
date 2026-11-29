import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  type OutputRef,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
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
  standalone: true,
  imports: [
    NgTemplateOutlet,
    MatToolbar,
    MatButton,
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
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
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
  readonly notificationClick = output<void>();
  readonly userMenuSelect = output<MenuItem>();

  /** Programmatic `OutputRef` alias for `themeMode` without registering a duplicate `NG1054` output. */
  get themeModeChange(): OutputRef<MagicThemeMode | undefined> {
    return this.themeMode;
  }

  protected readonly isNeutral = computed(() => this.color() === 'neutral');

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
  }

  protected handleNotificationClick(): void {
    if (this.disabled()) {
      return;
    }
    this.notificationClick.emit();
  }
}

