import { createVuetify, type ThemeDefinition, type VuetifyOptions } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { aliases, mdi } from 'vuetify/iconsets/mdi';
import { MAGIC_VUETIFY_THEME_COLORS } from './theme';

export type MagicVuetifyPaletteName =
  | 'azure-blue'
  | 'light-theme'
  | 'dark-theme'
  | 'rose-red'
  | 'cyan-orange'
  | 'orange-red'
  | 'magenta-violet';

/**
 * Material 3 named palettes shared across `react-mui`, `ng-mat`, `rn-paper`,
 * `vue-vuetify`, and `svelte-tw`.
 */
export const MAGIC_VUETIFY_PALETTES: Readonly<
  Record<MagicVuetifyPaletteName, ThemeDefinition>
> = {
  'azure-blue': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#005cbb',
      secondary: '#565e71',
      tertiary: '#343dff',
      background: '#faf9fd',
      surface: '#ffffff',
    },
  },
  'light-theme': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#7d00fa',
      secondary: '#645b70',
      tertiary: '#964900',
      background: '#fef8fc',
      surface: '#ffffff',
    },
  },
  'dark-theme': {
    dark: true,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.dark,
      primary: '#78ff6b',
      secondary: '#bbcbb2',
      tertiary: '#ffb787',
      background: '#121410',
      surface: '#1a1d18',
    },
  },
  'rose-red': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#ba005c',
      secondary: '#74565d',
      tertiary: '#c00100',
      background: '#fff8f8',
      surface: '#ffffff',
    },
  },
  'cyan-orange': {
    dark: true,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.dark,
      primary: '#00dddd',
      secondary: '#b0cccb',
      tertiary: '#ffb787',
      background: '#101414',
      surface: '#181d1d',
    },
  },
  'orange-red': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#964900',
      secondary: '#755846',
      tertiary: '#c00100',
      background: '#fff8f5',
      surface: '#ffffff',
    },
  },
  'magenta-violet': {
    dark: true,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.dark,
      primary: '#ffabf3',
      secondary: '#dabfd2',
      tertiary: '#d5baff',
      background: '#161215',
      surface: '#201a1e',
    },
  },
};

/**
 * Resolves a Storybook global `theme` value (`dark`, `light`, or named M3 palette)
 * to a registered Vuetify theme key.
 */
export function resolveMagicVuetifyTheme(raw: unknown): string {
  if (raw === 'dark' || raw === 'magicDark') {
    return 'magicDark';
  }
  if (raw === 'light' || raw === 'magicLight') {
    return 'magicLight';
  }
  if (typeof raw === 'string' && raw in MAGIC_VUETIFY_PALETTES) {
    return raw;
  }
  return 'magicLight';
}

/**
 * Creates a configured Vuetify 3 instance with mono-magic Material 3 theme colors
 * covering all `ColorIntent` tokens (`primary`, `secondary`, `tertiary`, `success`,
 * `warning`, `error`, `neutral`) and all 7 Material 3 named palettes.
 */
export function createMagicVuetify(overrides: VuetifyOptions = {}) {
  return createVuetify({
    components,
    directives,
    icons: {
      defaultSet: 'mdi',
      aliases,
      sets: {
        mdi,
      },
    },
    theme: {
      defaultTheme: 'magicLight',
      themes: {
        magicLight: {
          dark: false,
          colors: {
            ...MAGIC_VUETIFY_THEME_COLORS.light,
          },
        },
        magicDark: {
          dark: true,
          colors: {
            ...MAGIC_VUETIFY_THEME_COLORS.dark,
          },
        },
        ...MAGIC_VUETIFY_PALETTES,
      },
    },
    ...overrides,
  });
}
