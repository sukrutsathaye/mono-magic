import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { parseThemePreference, THEME_CLASSES, THEME_STORAGE_KEY, ThemeService } from './theme.service';

type ChangeListener = (event: MediaQueryListEvent) => void;

/** A `matchMedia` stub whose OS dark setting the test can flip. */
function fakeMedia(initiallyDark: boolean) {
  const listeners = new Set<ChangeListener>();
  const media = {
    matches: initiallyDark,
    addEventListener: vi.fn((_type: string, listener: ChangeListener) => listeners.add(listener)),
    removeEventListener: vi.fn((_type: string, listener: ChangeListener) => listeners.delete(listener)),
  };
  const setDark = (dark: boolean) => {
    media.matches = dark;
    listeners.forEach((listener) => listener({ matches: dark } as MediaQueryListEvent));
  };
  return { media, setDark, listeners };
}

function setup(initiallyDark = false) {
  const fake = fakeMedia(initiallyDark);
  // jsdom has no matchMedia, so define one for the test.
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => fake.media });
  const service = TestBed.inject(ThemeService);
  TestBed.tick();
  return { ...fake, service, root: TestBed.inject(DOCUMENT).documentElement };
}

describe('parseThemePreference', () => {
  it('accepts light and dark and falls back to system', () => {
    expect(parseThemePreference('light')).toBe('light');
    expect(parseThemePreference('dark')).toBe('dark');
    expect(parseThemePreference('sepia')).toBe('system');
    expect(parseThemePreference(null)).toBe('system');
    expect(parseThemePreference(undefined)).toBe('system');
  });
});

describe('ThemeService', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove(THEME_CLASSES.light, THEME_CLASSES.dark);
    vi.restoreAllMocks();
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('defaults to light where matchMedia is unavailable', () => {
    const service = TestBed.inject(ThemeService);
    expect(service.theme()).toBe('light');
  });

  it('follows the OS until the user picks a theme', () => {
    const { service, setDark, root } = setup(false);
    expect(service.preference()).toBe('system');
    expect(service.theme()).toBe('light');
    expect(root.classList.contains(THEME_CLASSES.light)).toBe(false);

    setDark(true);
    expect(service.theme()).toBe('dark');
  });

  it('saves a picked theme, applies its class and clears it for system', () => {
    const { service, root } = setup(false);
    service.toggle();
    TestBed.tick();
    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(root.classList.contains(THEME_CLASSES.dark)).toBe(true);

    service.toggle();
    TestBed.tick();
    expect(service.theme()).toBe('light');
    expect(root.classList.contains(THEME_CLASSES.light)).toBe(true);
    expect(root.classList.contains(THEME_CLASSES.dark)).toBe(false);

    service.setPreference('system');
    TestBed.tick();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(root.classList.contains(THEME_CLASSES.light)).toBe(false);
  });

  it('restores a saved preference and ignores the OS for it', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    const { service, setDark } = setup(false);
    expect(service.preference()).toBe('dark');
    setDark(false);
    expect(service.theme()).toBe('dark');
  });

  it('keeps working when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { service } = setup(true);
    expect(service.theme()).toBe('dark');
    service.setPreference('light');
    expect(service.theme()).toBe('light');
  });

  it('stops listening to the OS when destroyed', () => {
    const { listeners } = setup();
    expect(listeners.size).toBe(1);
    TestBed.resetTestingModule();
    expect(listeners.size).toBe(0);
  });
});
