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
  | 'magenta-violet'
  | 'emerald-forest'
  | 'midnight-violet'
  | 'nordic-slate'
  | 'amber-copper';

/** Material Icons style a theme prefers. Vuetify renders the MDI icon set, so this is advisory. */
export type MagicVuetifyIconStyle = 'filled' | 'outlined' | 'rounded' | 'sharp';

/** Non-color design tokens one theme owns: purpose, typefaces, icon style and corner radius. */
export interface MagicVuetifyThemeTokens {
  /** Human-readable theme title for pickers. */
  displayName: string;
  /** What the theme is designed for. */
  description: string;
  /** Font stack for body copy, labels and controls. */
  bodyFontFamily: string;
  /** Font stack for headings. */
  displayFontFamily: string;
  /** Preferred Material Icons style, shared with the other UI libraries. */
  iconStyle: MagicVuetifyIconStyle;
  /** Base corner radius in px. */
  radius: number;
}

/** Typography, icon style and radius for every {@link MagicVuetifyPaletteName}. */
export const MAGIC_VUETIFY_THEME_TOKENS: Readonly<
  Record<MagicVuetifyPaletteName, MagicVuetifyThemeTokens>
> = {
  'azure-blue': {
    displayName: 'Azure (Light)',
    description:
      'The dependable default for everyday product UI: clear-sky blue with a warm amber accent.',
    bodyFontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'filled',
    radius: 12,
  },
  'light-theme': {
    displayName: 'Iris (Light)',
    description:
      'Friendly and creative: iris violet with an apricot accent for consumer and onboarding flows.',
    bodyFontFamily: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'rounded',
    radius: 16,
  },
  'dark-theme': {
    displayName: 'Terminal (Dark)',
    description:
      'A focused dark workspace for developer and operations tools: phosphor green with terminal amber.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'sharp',
    radius: 4,
  },
  'rose-red': {
    displayName: 'Rosewood (Light)',
    description:
      'Editorial and expressive: deep rose with a brick accent for lifestyle, beauty and publishing.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Fraunces, Georgia, "Times New Roman", serif',
    iconStyle: 'outlined',
    radius: 20,
  },
  'cyan-orange': {
    displayName: 'Deep Sea (Dark)',
    description:
      'High-contrast dark for dashboards and analytics: luminous cyan balanced by a complementary orange.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'outlined',
    radius: 8,
  },
  'orange-red': {
    displayName: 'Terracotta (Light)',
    description:
      'Warm and welcoming: burnt orange on cream surfaces for food, hospitality and commerce.',
    bodyFontFamily: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Fraunces, Georgia, "Times New Roman", serif',
    iconStyle: 'rounded',
    radius: 16,
  },
  'magenta-violet': {
    displayName: 'Nebula (Dark)',
    description:
      'Vivid night mode for media and entertainment: glowing magenta with a violet accent.',
    bodyFontFamily: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'rounded',
    radius: 20,
  },
  'emerald-forest': {
    displayName: 'Emerald Forest (Light)',
    description:
      'Calm and grounded: pine green, sage and clay on warm paper for wellbeing, finance and sustainability.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Fraunces, Georgia, "Times New Roman", serif',
    iconStyle: 'outlined',
    radius: 12,
  },
  'midnight-violet': {
    displayName: 'Midnight Violet (Dark)',
    description:
      'Obsidian canvas with electric violet and neon teal for bold, technical, cyberpunk-leaning products.',
    bodyFontFamily: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'sharp',
    radius: 2,
  },
  'nordic-slate': {
    displayName: 'Nordic Slate (Light)',
    description:
      'Understated enterprise neutral: cool slate with ice-blue highlights for dense back-office screens.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'outlined',
    radius: 6,
  },
  'amber-copper': {
    displayName: 'Amber Copper (Dark)',
    description:
      'Espresso-dark surfaces with rich amber and copper for premium, crafted, late-evening experiences.',
    bodyFontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Fraunces, Georgia, "Times New Roman", serif',
    iconStyle: 'filled',
    radius: 12,
  },
};

/**
 * Vuetify theme `variables` for a theme, emitted as `--v-magic-font-body`,
 * `--v-magic-font-display`, `--v-magic-radius` and `--v-magic-icon-style`.
 * `styles/magic-theme.css` applies the font variables to `.v-application`.
 */
function magicThemeVariables(
  name: MagicVuetifyPaletteName,
): Record<string, string | number> {
  const tokens = MAGIC_VUETIFY_THEME_TOKENS[name];
  return {
    'magic-font-body': tokens.bodyFontFamily,
    'magic-font-display': tokens.displayFontFamily,
    'magic-radius': `${tokens.radius}px`,
    'magic-icon-style': tokens.iconStyle,
  };
}

/**
 * Material 3 named themes shared across `react-mui`, `ng-mat`, `rn-paper`,
 * `fl-mat`, `vue-vuetify`, and `svelte-tw`.
 */
export const MAGIC_VUETIFY_PALETTES: Readonly<
  Record<MagicVuetifyPaletteName, ThemeDefinition>
> = {
  'azure-blue': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#055ac2',
      secondary: '#575e71',
      tertiary: '#8b5000',
      neutral: '#434750',
      background: '#faf9fe',
      surface: '#ffffff',
    },
    variables: magicThemeVariables('azure-blue'),
  },
  'light-theme': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#693ed5',
      secondary: '#615b71',
      tertiary: '#a43c25',
      neutral: '#494551',
      background: '#fdf7ff',
      surface: '#ffffff',
    },
    variables: magicThemeVariables('light-theme'),
  },
  'dark-theme': {
    dark: true,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.dark,
      primary: '#57df8d',
      secondary: '#b6ccb8',
      tertiary: '#f7bd4f',
      neutral: '#bfc9be',
      background: '#101411',
      surface: '#191d19',
    },
    variables: magicThemeVariables('dark-theme'),
  },
  'rose-red': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#b5185e',
      secondary: '#74565e',
      tertiary: '#a33c2b',
      neutral: '#544246',
      background: '#fff8f8',
      surface: '#ffffff',
    },
    variables: magicThemeVariables('rose-red'),
  },
  'cyan-orange': {
    dark: true,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.dark,
      primary: '#49d7f4',
      secondary: '#b2cbd2',
      tertiary: '#ffb786',
      neutral: '#bcc9cd',
      background: '#0f1416',
      surface: '#171d1e',
    },
    variables: magicThemeVariables('cyan-orange'),
  },
  'orange-red': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#9a460d',
      secondary: '#765848',
      tertiary: '#ae2f32',
      neutral: '#574238',
      background: '#fff8f6',
      surface: '#ffffff',
    },
    variables: magicThemeVariables('orange-red'),
  },
  'magenta-violet': {
    dark: true,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.dark,
      primary: '#fface9',
      secondary: '#dcbed0',
      tertiary: '#cebdff',
      neutral: '#d4c1cc',
      background: '#181216',
      surface: '#201a1e',
    },
    variables: magicThemeVariables('magenta-violet'),
  },
  'emerald-forest': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#136c48',
      secondary: '#4d6356',
      tertiary: '#835424',
      neutral: '#4c4635',
      background: '#fff8ef',
      surface: '#ffffff',
    },
    variables: magicThemeVariables('emerald-forest'),
  },
  'midnight-violet': {
    dark: true,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.dark,
      primary: '#d0bcff',
      secondary: '#ccc2db',
      tertiary: '#3cddc7',
      neutral: '#c6c5d0',
      background: '#131316',
      surface: '#1b1b1f',
    },
    variables: magicThemeVariables('midnight-violet'),
  },
  'nordic-slate': {
    dark: false,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.light,
      primary: '#4b6078',
      secondary: '#526070',
      tertiary: '#00658e',
      neutral: '#43474d',
      background: '#faf9fb',
      surface: '#ffffff',
    },
    variables: magicThemeVariables('nordic-slate'),
  },
  'amber-copper': {
    dark: true,
    colors: {
      ...MAGIC_VUETIFY_THEME_COLORS.dark,
      primary: '#ffb94c',
      secondary: '#ddc2a1',
      tertiary: '#ffb596',
      neutral: '#dcc2ae',
      background: '#1b110a',
      surface: '#231a11',
    },
    variables: magicThemeVariables('amber-copper'),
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
 * `warning`, `error`, `neutral`) and every named Material 3 theme.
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
