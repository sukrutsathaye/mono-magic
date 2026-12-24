import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Platform } from 'react-native';
import {
  configureFonts,
  MD3DarkTheme,
  MD3LightTheme,
  PaperProvider,
  useTheme,
  type MD3Theme,
  type ProviderProps,
} from 'react-native-paper';
import type {
  AtomicSize,
  ButtonShape,
  ColorIntent,
} from '@mono-magic/atomic-design-interfaces';
import {
  ensureWebMaterialIconsFont,
  MagicIcon,
  MagicIconStyleContext,
  type MagicIconStyle,
} from '../core/icon';

/** Named Material 3 themes shared with the other UI libraries (`ng-mat`, `react-mui`, `fl-mat`). */
export type MagicPaperPaletteName =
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

/** Picker entry describing a theme: display `title`, an emoji `right` adornment, and whether it is a `dark` scheme. */
export interface MagicPaperPaletteOption {
  value: MagicPaperPaletteName;
  title: string;
  right: string;
  dark: boolean;
}

/** All selectable themes, in display order, for theme pickers in Storybook and showcase apps. */
export const MAGIC_PAPER_PALETTE_OPTIONS: readonly MagicPaperPaletteOption[] = [
  {
    value: 'azure-blue',
    title: 'Azure (Light)',
    right: '💙',
    dark: false,
  },
  {
    value: 'light-theme',
    title: 'Iris (Light)',
    right: '🪻',
    dark: false,
  },
  {
    value: 'dark-theme',
    title: 'Terminal (Dark)',
    right: '🖥️',
    dark: true,
  },
  {
    value: 'rose-red',
    title: 'Rosewood (Light)',
    right: '🌹',
    dark: false,
  },
  {
    value: 'cyan-orange',
    title: 'Deep Sea (Dark)',
    right: '🌊',
    dark: true,
  },
  {
    value: 'orange-red',
    title: 'Terracotta (Light)',
    right: '🏺',
    dark: false,
  },
  {
    value: 'magenta-violet',
    title: 'Nebula (Dark)',
    right: '🌌',
    dark: true,
  },
  {
    value: 'emerald-forest',
    title: 'Emerald Forest (Light)',
    right: '🌲',
    dark: false,
  },
  {
    value: 'midnight-violet',
    title: 'Midnight Violet (Dark)',
    right: '🔮',
    dark: true,
  },
  {
    value: 'nordic-slate',
    title: 'Nordic Slate (Light)',
    right: '🧊',
    dark: false,
  },
  {
    value: 'amber-copper',
    title: 'Amber Copper (Dark)',
    right: '☕',
    dark: true,
  },
] as const;

/** Non-color design tokens one theme owns: purpose, typefaces, icon style and corner roundness. */
export interface MagicPaperThemeTokens {
  /** What the theme is designed for. */
  description: string;
  /** Font stack for body copy, labels and controls. */
  bodyFontFamily: string;
  /** Font stack for display, headline and title text. */
  displayFontFamily: string;
  /** Material Icons family used for string icons (web only; native renders filled glyphs). */
  iconStyle: MagicIconStyle;
  /** Base corner radius in logical pixels, applied as the Paper theme `roundness`. */
  roundness: number;
}

/** Typography, icon style and roundness for every {@link MagicPaperPaletteName}. */
export const MAGIC_PAPER_THEME_TOKENS: Record<
  MagicPaperPaletteName,
  MagicPaperThemeTokens
> = {
  'azure-blue': {
    description:
      'The dependable default for everyday product UI: clear-sky blue with a warm amber accent.',
    bodyFontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'filled',
    roundness: 12,
  },
  'light-theme': {
    description:
      'Friendly and creative: iris violet with an apricot accent for consumer and onboarding flows.',
    bodyFontFamily: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'rounded',
    roundness: 16,
  },
  'dark-theme': {
    description:
      'A focused dark workspace for developer and operations tools: phosphor green with terminal amber.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'sharp',
    roundness: 4,
  },
  'rose-red': {
    description:
      'Editorial and expressive: deep rose with a brick accent for lifestyle, beauty and publishing.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Fraunces, Georgia, "Times New Roman", serif',
    iconStyle: 'outlined',
    roundness: 20,
  },
  'cyan-orange': {
    description:
      'High-contrast dark for dashboards and analytics: luminous cyan balanced by a complementary orange.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'outlined',
    roundness: 8,
  },
  'orange-red': {
    description:
      'Warm and welcoming: burnt orange on cream surfaces for food, hospitality and commerce.',
    bodyFontFamily: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Fraunces, Georgia, "Times New Roman", serif',
    iconStyle: 'rounded',
    roundness: 16,
  },
  'magenta-violet': {
    description:
      'Vivid night mode for media and entertainment: glowing magenta with a violet accent.',
    bodyFontFamily: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'rounded',
    roundness: 20,
  },
  'emerald-forest': {
    description:
      'Calm and grounded: pine green, sage and clay on warm paper for wellbeing, finance and sustainability.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Fraunces, Georgia, "Times New Roman", serif',
    iconStyle: 'outlined',
    roundness: 12,
  },
  'midnight-violet': {
    description:
      'Obsidian canvas with electric violet and neon teal for bold, technical, cyberpunk-leaning products.',
    bodyFontFamily: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'sharp',
    roundness: 2,
  },
  'nordic-slate': {
    description:
      'Understated enterprise neutral: cool slate with ice-blue highlights for dense back-office screens.',
    bodyFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    iconStyle: 'outlined',
    roundness: 6,
  },
  'amber-copper': {
    description:
      'Espresso-dark surfaces with rich amber and copper for premium, crafted, late-evening experiences.',
    bodyFontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    displayFontFamily: 'Fraunces, Georgia, "Times New Roman", serif',
    iconStyle: 'filled',
    roundness: 12,
  },
};

/** A React Native Paper `MD3Theme` carrying the Magic theme tokens it was built from. */
export type MagicPaperTheme = MD3Theme & { magic?: MagicPaperThemeTokens };

/** Material 3 color role quartet (`main` / `onMain` / `container` / `onContainer`) resolved for one {@link ColorIntent}. */
export interface MagicPaperIntentColors {
  main: string;
  onMain: string;
  container: string;
  onContainer: string;
}

/** Extra `success` and `warning` roles that React Native Paper does not ship, keyed for light or dark schemes. */
export interface MagicPaperSemanticColors {
  success: MagicPaperIntentColors;
  warning: MagicPaperIntentColors;
}

/** Pixel metrics (height, font, icon, horizontal padding) that one {@link AtomicSize} maps to. */
export interface MagicPaperSizeMetrics {
  height: number;
  fontSize: number;
  iconSize: number;
  paddingHorizontal: number;
}

/** Shared {@link AtomicSize} → pixel metric scale used by every rn-paper atom for consistent density. */
export const MAGIC_PAPER_SIZE_METRICS: Record<
  AtomicSize,
  MagicPaperSizeMetrics
> = {
  xs: { height: 28, fontSize: 12, iconSize: 16, paddingHorizontal: 12 },
  sm: { height: 32, fontSize: 13, iconSize: 18, paddingHorizontal: 14 },
  md: { height: 40, fontSize: 14, iconSize: 18, paddingHorizontal: 24 },
  lg: { height: 48, fontSize: 16, iconSize: 22, paddingHorizontal: 28 },
  xl: { height: 56, fontSize: 18, iconSize: 24, paddingHorizontal: 32 },
};

/** Corner radius in pixels for each `ButtonShape` from the atomic contracts. */
export const MAGIC_PAPER_SHAPE_RADIUS: Record<ButtonShape, number> = {
  default: 12,
  square: 0,
  rounded: 8,
  pill: 999,
};

const LIGHT_SEMANTIC_COLORS: MagicPaperSemanticColors = {
  success: {
    main: '#1b6e3a',
    onMain: '#ffffff',
    container: '#a0f5b4',
    onContainer: '#00210c',
  },
  warning: {
    main: '#8a5100',
    onMain: '#ffffff',
    container: '#ffdcbd',
    onContainer: '#2d1600',
  },
};

const DARK_SEMANTIC_COLORS: MagicPaperSemanticColors = {
  success: {
    main: '#7fdc99',
    onMain: '#00391a',
    container: '#00522a',
    onContainer: '#a0f5b4',
  },
  warning: {
    main: '#ffb870',
    onMain: '#4a2800',
    container: '#693c00',
    onContainer: '#ffdcbd',
  },
};

/**
 * Returns the `success` / `warning` semantic roles for a light or dark scheme.
 *
 * @param dark - `true` for the dark scheme.
 * @returns Semantic color roles matching the scheme.
 */
export function getMagicPaperSemanticColors(
  dark: boolean
): MagicPaperSemanticColors {
  return dark ? DARK_SEMANTIC_COLORS : LIGHT_SEMANTIC_COLORS;
}

interface PaletteSeed {
  dark: boolean;
  colors: Partial<MD3Theme['colors']>;
}

const DISPLAY_FONT_VARIANTS = [
  'displayLarge',
  'displayMedium',
  'displaySmall',
  'headlineLarge',
  'headlineMedium',
  'headlineSmall',
  'titleLarge',
] as const;

/**
 * Builds the MD3 type scale for a theme. Custom typefaces are applied on web only, where
 * {@link ensureWebMaterialIconsFont} loads them; native apps keep the platform font unless
 * they bundle the families themselves and pass their own `theme`.
 */
function buildFonts(
  base: MD3Theme,
  tokens: MagicPaperThemeTokens
): MD3Theme['fonts'] {
  if (Platform.OS !== 'web') {
    return base.fonts;
  }
  const display = Object.fromEntries(
    DISPLAY_FONT_VARIANTS.map((variant) => [
      variant,
      { ...base.fonts[variant], fontFamily: tokens.displayFontFamily },
    ])
  );
  return {
    ...configureFonts({ config: { fontFamily: tokens.bodyFontFamily } }),
    ...display,
  } as MD3Theme['fonts'];
}

function buildTheme(
  name: MagicPaperPaletteName,
  { dark, colors }: PaletteSeed
): MagicPaperTheme {
  const base = dark ? MD3DarkTheme : MD3LightTheme;
  const tokens = MAGIC_PAPER_THEME_TOKENS[name];
  return {
    ...base,
    dark,
    roundness: tokens.roundness,
    fonts: buildFonts(base, tokens),
    magic: tokens,
    colors: {
      ...base.colors,
      ...colors,
      onBackground: colors.onSurface ?? base.colors.onBackground,
    },
  };
}

/** Pre-built React Native Paper theme for every {@link MagicPaperPaletteName}. */
export const MAGIC_PAPER_THEMES: Record<MagicPaperPaletteName, MagicPaperTheme> =
  {
    'azure-blue': buildTheme('azure-blue', {
      dark: false,
      colors: {
        primary: '#055ac2',
        onPrimary: '#ffffff',
        primaryContainer: '#d8e2ff',
        onPrimaryContainer: '#004395',
        secondary: '#575e71',
        onSecondary: '#ffffff',
        secondaryContainer: '#dbe2f9',
        onSecondaryContainer: '#3f4759',
        tertiary: '#8b5000',
        onTertiary: '#ffffff',
        tertiaryContainer: '#ffdcbe',
        onTertiaryContainer: '#6a3c00',
        surface: '#faf9fe',
        background: '#faf9fe',
        surfaceVariant: '#e3e2e7',
        onSurface: '#1a1b1f',
        onSurfaceVariant: '#434750',
        outline: '#747781',
        outlineVariant: '#c4c6d1',
        error: '#ba1a1a',
        onError: '#ffffff',
        errorContainer: '#ffdad6',
        onErrorContainer: '#410002',
      },
    }),
    'light-theme': buildTheme('light-theme', {
      dark: false,
      colors: {
        primary: '#693ed5',
        onPrimary: '#ffffff',
        primaryContainer: '#e8ddff',
        onPrimaryContainer: '#511cbd',
        secondary: '#615b71',
        onSecondary: '#ffffff',
        secondaryContainer: '#e8def8',
        onSecondaryContainer: '#494458',
        tertiary: '#a43c25',
        onTertiary: '#ffffff',
        tertiaryContainer: '#ffdad2',
        onTertiaryContainer: '#842510',
        surface: '#fdf7ff',
        background: '#fdf7ff',
        surfaceVariant: '#e6e1e9',
        onSurface: '#1c1b20',
        onSurfaceVariant: '#494551',
        outline: '#7a7582',
        outlineVariant: '#cac4d2',
        error: '#ba1a1a',
        onError: '#ffffff',
        errorContainer: '#ffdad6',
        onErrorContainer: '#410002',
      },
    }),
    'dark-theme': buildTheme('dark-theme', {
      dark: true,
      colors: {
        primary: '#57df8d',
        onPrimary: '#00391c',
        primaryContainer: '#00522b',
        onPrimaryContainer: '#75fca7',
        secondary: '#b6ccb8',
        onSecondary: '#223527',
        secondaryContainer: '#384b3c',
        onSecondaryContainer: '#d2e8d4',
        tertiary: '#f7bd4f',
        onTertiary: '#422c00',
        tertiaryContainer: '#5f4100',
        onTertiaryContainer: '#ffdeaa',
        surface: '#101411',
        background: '#101411',
        surfaceVariant: '#323632',
        onSurface: '#e0e3dd',
        onSurfaceVariant: '#bfc9be',
        outline: '#8a9389',
        outlineVariant: '#404941',
        error: '#ffb4ab',
        onError: '#690005',
        errorContainer: '#93000a',
        onErrorContainer: '#ffdad6',
      },
    }),
    'rose-red': buildTheme('rose-red', {
      dark: false,
      colors: {
        primary: '#b5185e',
        onPrimary: '#ffffff',
        primaryContainer: '#ffd9e1',
        onPrimaryContainer: '#8e0047',
        secondary: '#74565e',
        onSecondary: '#ffffff',
        secondaryContainer: '#ffd9e1',
        onSecondaryContainer: '#5b3f46',
        tertiary: '#a33c2b',
        onTertiary: '#ffffff',
        tertiaryContainer: '#ffdad4',
        onTertiaryContainer: '#832516',
        surface: '#fff8f8',
        background: '#fff8f8',
        surfaceVariant: '#efdfe1',
        onSurface: '#22191b',
        onSurfaceVariant: '#544246',
        outline: '#867276',
        outlineVariant: '#d9c0c5',
        error: '#ba1a1a',
        onError: '#ffffff',
        errorContainer: '#ffdad6',
        onErrorContainer: '#410002',
      },
    }),
    'cyan-orange': buildTheme('cyan-orange', {
      dark: true,
      colors: {
        primary: '#49d7f4',
        onPrimary: '#00363f',
        primaryContainer: '#004e5b',
        onPrimaryContainer: '#a8edff',
        secondary: '#b2cbd2',
        onSecondary: '#1c3439',
        secondaryContainer: '#334a50',
        onSecondaryContainer: '#cee7ee',
        tertiary: '#ffb786',
        onTertiary: '#502400',
        tertiaryContainer: '#723600',
        onTertiaryContainer: '#ffdcc6',
        surface: '#0f1416',
        background: '#0f1416',
        surfaceVariant: '#303637',
        onSurface: '#dee3e5',
        onSurfaceVariant: '#bcc9cd',
        outline: '#869397',
        outlineVariant: '#3d494c',
        error: '#ffb4ab',
        onError: '#690005',
        errorContainer: '#93000a',
        onErrorContainer: '#ffdad6',
      },
    }),
    'orange-red': buildTheme('orange-red', {
      dark: false,
      colors: {
        primary: '#9a460d',
        onPrimary: '#ffffff',
        primaryContainer: '#ffdbca',
        onPrimaryContainer: '#783200',
        secondary: '#765848',
        onSecondary: '#ffffff',
        secondaryContainer: '#ffdbca',
        onSecondaryContainer: '#5c4032',
        tertiary: '#ae2f32',
        onTertiary: '#ffffff',
        tertiaryContainer: '#ffdad7',
        onTertiaryContainer: '#8c151d',
        surface: '#fff8f6',
        background: '#fff8f6',
        surfaceVariant: '#f4ded4',
        onSurface: '#241913',
        onSurfaceVariant: '#574238',
        outline: '#8b7266',
        outlineVariant: '#dfc0b2',
        error: '#ba1a1a',
        onError: '#ffffff',
        errorContainer: '#ffdad6',
        onErrorContainer: '#410002',
      },
    }),
    'magenta-violet': buildTheme('magenta-violet', {
      dark: true,
      colors: {
        primary: '#fface9',
        onPrimary: '#5d0054',
        primaryContainer: '#840077',
        onPrimaryContainer: '#ffd7f1',
        secondary: '#dcbed0',
        onSecondary: '#3e2a38',
        secondaryContainer: '#56404f',
        onSecondaryContainer: '#f9daed',
        tertiary: '#cebdff',
        onTertiary: '#390094',
        tertiaryContainer: '#5028ae',
        onTertiaryContainer: '#e8ddff',
        surface: '#181216',
        background: '#181216',
        surfaceVariant: '#3a3337',
        onSurface: '#ecdfe5',
        onSurfaceVariant: '#d4c1cc',
        outline: '#9d8c96',
        outlineVariant: '#50434b',
        error: '#ffb4ab',
        onError: '#690005',
        errorContainer: '#93000a',
        onErrorContainer: '#ffdad6',
      },
    }),
    'emerald-forest': buildTheme('emerald-forest', {
      dark: false,
      colors: {
        primary: '#136c48',
        onPrimary: '#ffffff',
        primaryContainer: '#a2f4c7',
        onPrimaryContainer: '#005234',
        secondary: '#4d6356',
        onSecondary: '#ffffff',
        secondaryContainer: '#d0e8d7',
        onSecondaryContainer: '#364b3f',
        tertiary: '#835424',
        onTertiary: '#ffffff',
        tertiaryContainer: '#ffdcc0',
        onTertiaryContainer: '#683d0e',
        surface: '#fff8ef',
        background: '#fff8ef',
        surfaceVariant: '#e9e2d4',
        onSurface: '#1e1b13',
        onSurfaceVariant: '#4c4635',
        outline: '#7e7763',
        outlineVariant: '#cfc6af',
        error: '#ba1a1a',
        onError: '#ffffff',
        errorContainer: '#ffdad6',
        onErrorContainer: '#410002',
      },
    }),
    'midnight-violet': buildTheme('midnight-violet', {
      dark: true,
      colors: {
        primary: '#d0bcff',
        onPrimary: '#3c0091',
        primaryContainer: '#5516be',
        onPrimaryContainer: '#e9ddff',
        secondary: '#ccc2db',
        onSecondary: '#332d41',
        secondaryContainer: '#4a4458',
        onSecondaryContainer: '#e8def8',
        tertiary: '#3cddc7',
        onTertiary: '#003731',
        tertiaryContainer: '#005047',
        onTertiaryContainer: '#62fae3',
        surface: '#131316',
        background: '#131316',
        surfaceVariant: '#343438',
        onSurface: '#e4e1e6',
        onSurfaceVariant: '#c6c5d0',
        outline: '#90909a',
        outlineVariant: '#45464f',
        error: '#ffb4ab',
        onError: '#690005',
        errorContainer: '#93000a',
        onErrorContainer: '#ffdad6',
      },
    }),
    'nordic-slate': buildTheme('nordic-slate', {
      dark: false,
      colors: {
        primary: '#4b6078',
        onPrimary: '#ffffff',
        primaryContainer: '#d0e4ff',
        onPrimaryContainer: '#33485f',
        secondary: '#526070',
        onSecondary: '#ffffff',
        secondaryContainer: '#d6e4f7',
        onSecondaryContainer: '#3b4857',
        tertiary: '#00658e',
        onTertiary: '#ffffff',
        tertiaryContainer: '#c6e7ff',
        onTertiaryContainer: '#004c6c',
        surface: '#faf9fb',
        background: '#faf9fb',
        surfaceVariant: '#e3e2e4',
        onSurface: '#1b1c1d',
        onSurfaceVariant: '#43474d',
        outline: '#73777e',
        outlineVariant: '#c3c6cd',
        error: '#ba1a1a',
        onError: '#ffffff',
        errorContainer: '#ffdad6',
        onErrorContainer: '#410002',
      },
    }),
    'amber-copper': buildTheme('amber-copper', {
      dark: true,
      colors: {
        primary: '#ffb94c',
        onPrimary: '#442b00',
        primaryContainer: '#624000',
        onPrimaryContainer: '#ffddb2',
        secondary: '#ddc2a1',
        onSecondary: '#3e2e16',
        secondaryContainer: '#56442a',
        onSecondaryContainer: '#fadebc',
        tertiary: '#ffb596',
        onTertiary: '#581e00',
        tertiaryContainer: '#753313',
        onTertiaryContainer: '#ffdbcd',
        surface: '#1b110a',
        background: '#1b110a',
        surfaceVariant: '#3e3229',
        onSurface: '#f3dfd1',
        onSurfaceVariant: '#dcc2ae',
        outline: '#a48c7a',
        outlineVariant: '#564334',
        error: '#ffb4ab',
        onError: '#690005',
        errorContainer: '#93000a',
        onErrorContainer: '#ffdad6',
      },
    }),
  };

/**
 * Looks up the Material 3 theme for a named palette.
 *
 * @param palette - Palette name. Defaults to `azure-blue`.
 * @returns The matching `MD3Theme`.
 *
 * @example
 * ```tsx
 * <PaperProvider theme={createMagicPaperTheme('rose-red')}>{children}</PaperProvider>
 * ```
 */
export function createMagicPaperTheme(
  palette: MagicPaperPaletteName = 'azure-blue'
): MagicPaperTheme {
  return MAGIC_PAPER_THEMES[palette];
}

/** Default (`azure-blue`) Material 3 theme. */
export const magicPaperTheme: MagicPaperTheme = MAGIC_PAPER_THEMES['azure-blue'];

/** React context carrying the active semantic colors. `null` outside {@link MagicPaperProvider}, in which case consumers derive them from the theme. */
export const MagicPaperSemanticContext =
  createContext<MagicPaperSemanticColors | null>(null);

/**
 * Maps a contract {@link ColorIntent} onto the theme's Material 3 color roles.
 *
 * @param intent - Semantic color intent from the atomic contract.
 * @param theme - Active React Native Paper theme.
 * @param semantic - Optional semantic overrides. Defaults to {@link getMagicPaperSemanticColors} for the theme.
 * @returns The four color roles for `intent`.
 */
export function resolveMagicPaperIntent(
  intent: ColorIntent,
  theme: MD3Theme,
  semantic?: MagicPaperSemanticColors
): MagicPaperIntentColors {
  const resolvedSemantic = semantic ?? getMagicPaperSemanticColors(theme.dark);
  switch (intent) {
    case 'primary':
      return {
        main: theme.colors.primary,
        onMain: theme.colors.onPrimary,
        container: theme.colors.primaryContainer,
        onContainer: theme.colors.onPrimaryContainer,
      };
    case 'secondary':
      return {
        main: theme.colors.secondary,
        onMain: theme.colors.onSecondary,
        container: theme.colors.secondaryContainer,
        onContainer: theme.colors.onSecondaryContainer,
      };
    case 'tertiary':
      return {
        main: theme.colors.tertiary,
        onMain: theme.colors.onTertiary,
        container: theme.colors.tertiaryContainer,
        onContainer: theme.colors.onTertiaryContainer,
      };
    case 'success':
      return resolvedSemantic.success;
    case 'warning':
      return resolvedSemantic.warning;
    case 'error':
      return {
        main: theme.colors.error,
        onMain: theme.colors.onError,
        container: theme.colors.errorContainer,
        onContainer: theme.colors.onErrorContainer,
      };
    case 'neutral':
      return {
        main: theme.colors.onSurfaceVariant,
        onMain: theme.colors.surface,
        container: theme.colors.surfaceVariant,
        onContainer: theme.colors.onSurface,
      };
  }
}

/** Everything a component needs to color itself: theme, raw colors, semantic roles, dark flag and an intent resolver. */
export interface MagicPaperColorTokens {
  theme: MD3Theme;
  colors: MD3Theme['colors'];
  semantic: MagicPaperSemanticColors;
  dark: boolean;
  resolveIntent: (intent: ColorIntent) => MagicPaperIntentColors;
}

/**
 * Hook returning memoized {@link MagicPaperColorTokens} for the nearest Paper theme.
 *
 * @returns Color tokens plus a `resolveIntent` helper.
 *
 * @example
 * ```tsx
 * const { resolveIntent } = useMagicPaperColors();
 * const { main, onMain } = resolveIntent('success');
 * ```
 */
export function useMagicPaperColors(): MagicPaperColorTokens {
  const theme = useTheme<MD3Theme>();
  const contextSemantic = useContext(MagicPaperSemanticContext);
  const semantic = contextSemantic ?? getMagicPaperSemanticColors(theme.dark);

  return useMemo(
    () => ({
      theme,
      colors: theme.colors,
      semantic,
      dark: theme.dark,
      resolveIntent: (intent: ColorIntent) =>
        resolveMagicPaperIntent(intent, theme, semantic),
    }),
    [theme, semantic]
  );
}

function createDefaultPaperSettings(
  fallbackColor: string
): NonNullable<ProviderProps['settings']> {
  return {
    icon: ({ name, color, size, testID }) => (
      <MagicIcon
        icon={typeof name === 'string' ? name : '•'}
        color={color ?? fallbackColor}
        size={size ?? 18}
        testID={testID}
      />
    ),
  };
}

/** Props for {@link MagicPaperProvider}. */
export interface MagicPaperProviderProps {
  children: ReactNode;
  /** Named Material 3 palette. Ignored when `theme` is explicitly supplied. */
  palette?: MagicPaperPaletteName;
  /** Explicit Material 3 theme override. */
  theme?: MD3Theme;
  /** Optional React Native Paper provider settings override. */
  settings?: ProviderProps['settings'];
}

/**
 * Root provider for every rn-paper component: wires the Material 3 theme (colors, typefaces,
 * roundness), semantic colors and the theme's Material Icons style into React Native Paper.
 *
 * @example
 * ```tsx
 * <MagicPaperProvider palette="dark-theme">
 *   <App />
 * </MagicPaperProvider>
 * ```
 */
export function MagicPaperProvider({
  children,
  palette = 'azure-blue',
  theme,
  settings,
}: MagicPaperProviderProps) {
  ensureWebMaterialIconsFont();
  const resolvedTheme: MagicPaperTheme = theme ?? createMagicPaperTheme(palette);
  const iconStyle = resolvedTheme.magic?.iconStyle ?? 'filled';
  const semanticColors = getMagicPaperSemanticColors(resolvedTheme.dark);
  const mergedSettings = useMemo(() => {
    const defaults = createDefaultPaperSettings(resolvedTheme.colors.onSurface);
    return settings ? { ...defaults, ...settings } : defaults;
  }, [resolvedTheme.colors.onSurface, settings]);

  return (
    <MagicPaperSemanticContext value={semanticColors}>
      <MagicIconStyleContext value={iconStyle}>
        <PaperProvider theme={resolvedTheme} settings={mergedSettings}>
          {children}
        </PaperProvider>
      </MagicIconStyleContext>
    </MagicPaperSemanticContext>
  );
}
