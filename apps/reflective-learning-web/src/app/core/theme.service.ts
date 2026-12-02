import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';

/** What the user picked: a fixed theme, or follow the operating system. */
export type ThemePreference = 'light' | 'dark' | 'system';

/** The theme actually on screen once `system` is resolved. */
export type ResolvedTheme = 'light' | 'dark';

/** `localStorage` key for the saved preference; `index.html` reads it before boot. */
export const THEME_STORAGE_KEY = 'rl-theme';

/** Classes set on `<html>`; the stylesheet maps each to a `color-scheme`. */
export const THEME_CLASSES: Readonly<Record<ResolvedTheme, string>> = {
  light: 'rl-theme-light',
  dark: 'rl-theme-dark',
};

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Narrows an unknown stored value to a {@link ThemePreference}.
 *
 * @param value - Raw value read from storage.
 * @returns The preference, or `system` when the value is missing or unknown.
 */
export function parseThemePreference(value: string | null | undefined): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system';
}

/**
 * Owns the light/dark theme: reads and saves the preference, follows the OS
 * while the preference is `system`, and mirrors the result onto `<html>`.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly media = this.window?.matchMedia?.(DARK_QUERY);
  private readonly systemDark = signal(this.media?.matches ?? false);

  /** The saved preference; `system` until the user picks a theme. */
  readonly preference = signal<ThemePreference>(parseThemePreference(this.read()));

  /** The theme on screen, with `system` resolved against the OS setting. */
  readonly theme = computed<ResolvedTheme>(() => {
    const preference = this.preference();
    if (preference !== 'system') {
      return preference;
    }
    return this.systemDark() ? 'dark' : 'light';
  });

  constructor() {
    const onChange = (event: MediaQueryListEvent): void => this.systemDark.set(event.matches);
    this.media?.addEventListener?.('change', onChange);
    inject(DestroyRef).onDestroy(() => this.media?.removeEventListener?.('change', onChange));
    effect(() => this.apply(this.preference()));
  }

  /**
   * Sets and saves a preference.
   *
   * @param preference - `light`, `dark`, or `system` to follow the OS again.
   */
  setPreference(preference: ThemePreference): void {
    this.preference.set(preference);
    this.write(preference);
  }

  /** Switches to the opposite of the theme on screen and saves that choice. */
  toggle(): void {
    this.setPreference(this.theme() === 'dark' ? 'light' : 'dark');
  }

  /** Puts the class for a fixed preference on `<html>`, or none to follow the OS. */
  private apply(preference: ThemePreference): void {
    const classes = this.document.documentElement.classList;
    classes.remove(THEME_CLASSES.light, THEME_CLASSES.dark);
    if (preference !== 'system') {
      classes.add(THEME_CLASSES[preference]);
    }
  }

  /** Reads the saved preference; storage can be missing or blocked. */
  private read(): string | null {
    try {
      return this.window?.localStorage.getItem(THEME_STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }

  /** Saves the preference, removing the key for `system`. Ignores blocked storage. */
  private write(preference: ThemePreference): void {
    try {
      const storage = this.window?.localStorage;
      if (preference === 'system') {
        storage?.removeItem(THEME_STORAGE_KEY);
      } else {
        storage?.setItem(THEME_STORAGE_KEY, preference);
      }
    } catch {
      // Private mode or blocked site data: the theme still applies for this visit.
    }
  }
}
