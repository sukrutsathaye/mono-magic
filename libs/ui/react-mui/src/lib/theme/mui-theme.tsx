import type { ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import {
  createTheme,
  ThemeProvider,
  type PaletteColor,
  type PaletteColorOptions,
  type Theme,
} from '@mui/material/styles';
import type {
  AtomicSize,
  ButtonShape,
  ColorIntent,
} from '@mono-magic/atomic-design-interfaces';

/**
 * Custom Material 3 surface and tonal container tokens attached to `theme.palette.magic`.
 */
export interface MagicPaletteTokens {
  /** Per-intent container fill color (M3 tonal container). */
  container: Record<ColorIntent, string>;
  /** Per-intent foreground color rendered on top of the tonal container. */
  onContainer: Record<ColorIntent, string>;
  /** Highest emphasis surface container background. */
  surfaceContainerHighest: string;
  /** Muted foreground / icon color on surfaces. */
  onSurfaceVariant: string;
  /** Standard M3 border / divider outline color. */
  outline: string;
  /** Default M3 surface background color. */
  surface: string;
  /** Default foreground color rendered on surfaces. */
  onSurface: string;
}

declare module '@mui/material/styles' {
  interface Palette {
    tertiary: PaletteColor;
    neutral: PaletteColor;
    magic: MagicPaletteTokens;
  }

  interface PaletteOptions {
    tertiary?: PaletteColorOptions;
    neutral?: PaletteColorOptions;
    magic?: MagicPaletteTokens;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/IconButton' {
  interface IconButtonPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Fab' {
  interface FabPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Badge' {
  interface BadgePropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Chip' {
  interface ChipPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Checkbox' {
  interface CheckboxPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Radio' {
  interface RadioPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Switch' {
  interface SwitchPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Slider' {
  interface SliderPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/LinearProgress' {
  interface LinearProgressPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/CircularProgress' {
  interface CircularProgressPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/ToggleButton' {
  interface ToggleButtonPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/ToggleButtonGroup' {
  interface ToggleButtonGroupPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/FormControl' {
  interface FormControlPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/InputBase' {
  interface InputBasePropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/FormLabel' {
  interface FormLabelPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Icon' {
  interface IconPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Alert' {
  interface AlertPropsColorOverrides {
    primary: true;
    secondary: true;
    tertiary: true;
    neutral: true;
  }
}

declare module '@mui/material/Tabs' {
  interface TabsPropsIndicatorColorOverrides {
    tertiary: true;
    neutral: true;
    success: true;
    warning: true;
    error: true;
  }
}

/**
 * Supported Material 3 theme identifiers shared across every `@mono-magic` UI library.
 */
export type MagicPaletteName =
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

/** Material Icons family a theme renders string icons with. */
export type MagicIconStyle = 'filled' | 'outlined' | 'rounded' | 'sharp';

/** CSS class (and bundled icon font) used for each `MagicIconStyle`. */
export const MAGIC_ICON_STYLE_CLASS: Record<MagicIconStyle, string> = {
  filled: 'material-icons',
  outlined: 'material-icons-outlined',
  rounded: 'material-icons-round',
  sharp: 'material-icons-sharp',
};

/** Font stacks one theme applies to body copy and to headings. */
export interface MagicThemeTypography {
  /** Font stack for body copy, labels and controls. */
  body: string;
  /** Font stack for headings (`h1`–`h6`). */
  display: string;
}

/** One named Material 3 theme: color roles plus its typography, icon style and corner radius. */
export interface MagicPaletteDefinition {
  id: MagicPaletteName;
  displayName: string;
  /** What the theme is designed for. */
  description: string;
  mode: 'light' | 'dark';
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerHighest: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  typography: MagicThemeTypography;
  iconStyle: MagicIconStyle;
  /** Base corner radius in px for surfaces and controls. */
  radius: number;
}

/**
 * The 11 Material 3 themes shared across `@mono-magic` UI libraries. Color roles are
 * generated from each theme's primary and tertiary seed colors with Material's HCT
 * tonal palettes, so every pairing meets Material 3 contrast guidance.
 */
export const MAGIC_PALETTE_DEFINITIONS: Record<
  MagicPaletteName,
  MagicPaletteDefinition
> = {
  'azure-blue': {
    id: 'azure-blue',
    displayName: 'Azure (Light)',
    description:
      'The dependable default for everyday product UI: clear-sky blue with a warm amber accent.',
    mode: 'light',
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
    surfaceContainer: '#eeedf3',
    surfaceContainerHighest: '#e3e2e7',
    onSurface: '#1a1b1f',
    onSurfaceVariant: '#434750',
    outline: '#747781',
    outlineVariant: '#c4c6d1',
    typography: {
      body: 'Roboto, "Helvetica Neue", Arial, sans-serif',
      display: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    iconStyle: 'filled',
    radius: 12,
  },
  'light-theme': {
    id: 'light-theme',
    displayName: 'Iris (Light)',
    description:
      'Friendly and creative: iris violet with an apricot accent for consumer and onboarding flows.',
    mode: 'light',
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
    surfaceContainer: '#f2ecf4',
    surfaceContainerHighest: '#e6e1e9',
    onSurface: '#1c1b20',
    onSurfaceVariant: '#494551',
    outline: '#7a7582',
    outlineVariant: '#cac4d2',
    typography: {
      body: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
      display: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    iconStyle: 'rounded',
    radius: 16,
  },
  'dark-theme': {
    id: 'dark-theme',
    displayName: 'Terminal (Dark)',
    description:
      'A focused dark workspace for developer and operations tools: phosphor green with terminal amber.',
    mode: 'dark',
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
    surfaceContainer: '#1d211d',
    surfaceContainerHighest: '#323632',
    onSurface: '#e0e3dd',
    onSurfaceVariant: '#bfc9be',
    outline: '#8a9389',
    outlineVariant: '#404941',
    typography: {
      body: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
      display: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    iconStyle: 'sharp',
    radius: 4,
  },
  'rose-red': {
    id: 'rose-red',
    displayName: 'Rosewood (Light)',
    description:
      'Editorial and expressive: deep rose with a brick accent for lifestyle, beauty and publishing.',
    mode: 'light',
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
    surfaceContainer: '#fbeaec',
    surfaceContainerHighest: '#efdfe1',
    onSurface: '#22191b',
    onSurfaceVariant: '#544246',
    outline: '#867276',
    outlineVariant: '#d9c0c5',
    typography: {
      body: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
      display: 'Fraunces, Georgia, "Times New Roman", serif',
    },
    iconStyle: 'outlined',
    radius: 20,
  },
  'cyan-orange': {
    id: 'cyan-orange',
    displayName: 'Deep Sea (Dark)',
    description:
      'High-contrast dark for dashboards and analytics: luminous cyan balanced by a complementary orange.',
    mode: 'dark',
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
    surfaceContainer: '#1b2122',
    surfaceContainerHighest: '#303637',
    onSurface: '#dee3e5',
    onSurfaceVariant: '#bcc9cd',
    outline: '#869397',
    outlineVariant: '#3d494c',
    typography: {
      body: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
      display: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    iconStyle: 'outlined',
    radius: 8,
  },
  'orange-red': {
    id: 'orange-red',
    displayName: 'Terracotta (Light)',
    description:
      'Warm and welcoming: burnt orange on cream surfaces for food, hospitality and commerce.',
    mode: 'light',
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
    surfaceContainer: '#ffeae0',
    surfaceContainerHighest: '#f4ded4',
    onSurface: '#241913',
    onSurfaceVariant: '#574238',
    outline: '#8b7266',
    outlineVariant: '#dfc0b2',
    typography: {
      body: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
      display: 'Fraunces, Georgia, "Times New Roman", serif',
    },
    iconStyle: 'rounded',
    radius: 16,
  },
  'magenta-violet': {
    id: 'magenta-violet',
    displayName: 'Nebula (Dark)',
    description:
      'Vivid night mode for media and entertainment: glowing magenta with a violet accent.',
    mode: 'dark',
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
    surfaceContainer: '#241e22',
    surfaceContainerHighest: '#3a3337',
    onSurface: '#ecdfe5',
    onSurfaceVariant: '#d4c1cc',
    outline: '#9d8c96',
    outlineVariant: '#50434b',
    typography: {
      body: '"Plus Jakarta Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
      display: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    iconStyle: 'rounded',
    radius: 20,
  },
  'emerald-forest': {
    id: 'emerald-forest',
    displayName: 'Emerald Forest (Light)',
    description:
      'Calm and grounded: pine green, sage and clay on warm paper for wellbeing, finance and sustainability.',
    mode: 'light',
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
    surfaceContainer: '#f5eddf',
    surfaceContainerHighest: '#e9e2d4',
    onSurface: '#1e1b13',
    onSurfaceVariant: '#4c4635',
    outline: '#7e7763',
    outlineVariant: '#cfc6af',
    typography: {
      body: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
      display: 'Fraunces, Georgia, "Times New Roman", serif',
    },
    iconStyle: 'outlined',
    radius: 12,
  },
  'midnight-violet': {
    id: 'midnight-violet',
    displayName: 'Midnight Violet (Dark)',
    description:
      'Obsidian canvas with electric violet and neon teal for bold, technical, cyberpunk-leaning products.',
    mode: 'dark',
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
    surfaceContainer: '#1f1f23',
    surfaceContainerHighest: '#343438',
    onSurface: '#e4e1e6',
    onSurfaceVariant: '#c6c5d0',
    outline: '#90909a',
    outlineVariant: '#45464f',
    typography: {
      body: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
      display: '"Space Grotesk", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    iconStyle: 'sharp',
    radius: 2,
  },
  'nordic-slate': {
    id: 'nordic-slate',
    displayName: 'Nordic Slate (Light)',
    description:
      'Understated enterprise neutral: cool slate with ice-blue highlights for dense back-office screens.',
    mode: 'light',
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
    surfaceContainer: '#efedf0',
    surfaceContainerHighest: '#e3e2e4',
    onSurface: '#1b1c1d',
    onSurfaceVariant: '#43474d',
    outline: '#73777e',
    outlineVariant: '#c3c6cd',
    typography: {
      body: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
      display: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    iconStyle: 'outlined',
    radius: 6,
  },
  'amber-copper': {
    id: 'amber-copper',
    displayName: 'Amber Copper (Dark)',
    description:
      'Espresso-dark surfaces with rich amber and copper for premium, crafted, late-evening experiences.',
    mode: 'dark',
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
    surfaceContainer: '#281e15',
    surfaceContainerHighest: '#3e3229',
    onSurface: '#f3dfd1',
    onSurfaceVariant: '#dcc2ae',
    outline: '#a48c7a',
    outlineVariant: '#564334',
    typography: {
      body: 'Roboto, "Helvetica Neue", Arial, sans-serif',
      display: 'Fraunces, Georgia, "Times New Roman", serif',
    },
    iconStyle: 'filled',
    radius: 12,
  },
};

const SEMANTIC_TOKENS = {
  light: {
    error: {
      main: '#ba1a1a',
      contrastText: '#ffffff',
      container: '#ffdad6',
      onContainer: '#410002',
    },
    success: {
      main: '#1b6e3a',
      contrastText: '#ffffff',
      container: '#a0f5b4',
      onContainer: '#00210c',
    },
    warning: {
      main: '#8a5100',
      contrastText: '#ffffff',
      container: '#ffdcbd',
      onContainer: '#2d1600',
    },
  },
  dark: {
    error: {
      main: '#ffb4ab',
      contrastText: '#690005',
      container: '#93000a',
      onContainer: '#ffdad6',
    },
    success: {
      main: '#7fdc99',
      contrastText: '#00391a',
      container: '#00522a',
      onContainer: '#a0f5b4',
    },
    warning: {
      main: '#ffb870',
      contrastText: '#4a2800',
      container: '#693c00',
      onContainer: '#ffdcbd',
    },
  },
} as const;

/** Pixel metrics that one `AtomicSize` maps to, shared by every react-mui atom for consistent density. */
export interface MagicSizeMetric {
  /** Component control height in px. */
  height: number;
  /** Label / body font size in px. */
  fontSize: number;
  /** Icon glyph size in px. */
  iconSize: number;
  /** Horizontal inner padding in px. */
  horizontalPadding: number;
}

/**
 * Shared atomic size scale metrics in pixels matching the cross-platform design contract.
 */
export const MAGIC_SIZE_METRICS: Record<AtomicSize, MagicSizeMetric> = {
  xs: { height: 28, fontSize: 12, iconSize: 16, horizontalPadding: 12 },
  sm: { height: 32, fontSize: 13, iconSize: 18, horizontalPadding: 14 },
  md: { height: 40, fontSize: 14, iconSize: 18, horizontalPadding: 24 },
  lg: { height: 48, fontSize: 16, iconSize: 22, horizontalPadding: 28 },
  xl: { height: 56, fontSize: 18, iconSize: 24, horizontalPadding: 32 },
};

/**
 * Shared corner radius mapping for `ButtonShape` tokens (`default` preserves M3 default).
 */
export const MAGIC_SHAPE_RADIUS: Record<ButtonShape, number | undefined> = {
  default: undefined,
  square: 0,
  rounded: 8,
  pill: 999,
};

/** Themes whose `radius` is at least this many px render default-shaped controls as pills. */
export const MAGIC_PILL_RADIUS_THRESHOLD = 12;

/**
 * Creates a Material 3 configured MUI theme (colors, typography, icon style and shape) for one Magic theme.
 */
export function createMagicMuiTheme(
  palette: MagicPaletteName = 'azure-blue',
): Theme {
  const def = MAGIC_PALETTE_DEFINITIONS[palette];
  const semantic = SEMANTIC_TOKENS[def.mode];
  const displayType = { fontFamily: def.typography.display };
  // Soft themes keep Material's fully rounded controls; crisp themes square them off.
  const controlRadius =
    def.radius >= MAGIC_PILL_RADIUS_THRESHOLD ? MAGIC_SHAPE_RADIUS.pill : def.radius;
  const largeRadius = def.radius * 2;

  return createTheme({
    palette: {
      mode: def.mode,
      primary: {
        main: def.primary,
        contrastText: def.onPrimary,
      },
      secondary: {
        main: def.secondary,
        contrastText: def.onSecondary,
      },
      tertiary: {
        main: def.tertiary,
        contrastText: def.onTertiary,
      },
      error: {
        main: semantic.error.main,
        contrastText: semantic.error.contrastText,
      },
      success: {
        main: semantic.success.main,
        contrastText: semantic.success.contrastText,
      },
      warning: {
        main: semantic.warning.main,
        contrastText: semantic.warning.contrastText,
      },
      neutral: {
        main: def.onSurfaceVariant,
        contrastText: def.surface,
      },
      background: {
        default: def.surface,
        paper: def.surface,
      },
      text: {
        primary: def.onSurface,
        secondary: def.onSurfaceVariant,
      },
      divider: def.outline,
      magic: {
        container: {
          primary: def.primaryContainer,
          secondary: def.secondaryContainer,
          tertiary: def.tertiaryContainer,
          error: semantic.error.container,
          success: semantic.success.container,
          warning: semantic.warning.container,
          neutral: def.surfaceContainerHighest,
        },
        onContainer: {
          primary: def.onPrimaryContainer,
          secondary: def.onSecondaryContainer,
          tertiary: def.onTertiaryContainer,
          error: semantic.error.onContainer,
          success: semantic.success.onContainer,
          warning: semantic.warning.onContainer,
          neutral: def.onSurface,
        },
        surfaceContainerHighest: def.surfaceContainerHighest,
        onSurfaceVariant: def.onSurfaceVariant,
        outline: def.outline,
        surface: def.surface,
        onSurface: def.onSurface,
      },
    },
    typography: {
      fontFamily: def.typography.body,
      h1: displayType,
      h2: displayType,
      h3: displayType,
      h4: displayType,
      h5: displayType,
      h6: displayType,
    },
    shape: {
      borderRadius: def.radius,
    },
    components: {
      MuiIcon: {
        defaultProps: {
          baseClassName: MAGIC_ICON_STYLE_CLASS[def.iconStyle],
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: controlRadius,
            fontWeight: 600,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: def.surface,
            color: def.onSurface,
            backgroundImage: 'none',
            borderRadius: largeRadius,
            border: `1px solid ${def.outlineVariant}`,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: def.radius,
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            minHeight: 44,
          },
          indicator: {
            height: 3,
            borderTopLeftRadius: 3,
            borderTopRightRadius: 3,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            minHeight: 44,
            color: def.onSurfaceVariant,
          },
        },
      },
      MuiAccordion: {
        styleOverrides: {
          root: {
            backgroundColor: def.surface,
            color: def.onSurface,
            backgroundImage: 'none',
            borderColor: def.outline,
            borderRadius: def.radius,
            '&::before': {
              display: 'none',
            },
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: {
            fontWeight: 600,
          },
          colorDefault: {
            backgroundColor: def.primaryContainer,
            color: def.onPrimaryContainer,
          },
        },
      },
      MuiSnackbar: {
        styleOverrides: {
          root: {
            borderRadius: def.radius,
          },
        },
      },
    },
  });
}

/**
 * Prebuilt MUI theme instances for every Magic theme.
 */
export const MAGIC_MUI_THEMES = Object.fromEntries(
  (Object.keys(MAGIC_PALETTE_DEFINITIONS) as MagicPaletteName[]).map((name) => [
    name,
    createMagicMuiTheme(name),
  ]),
) as Record<MagicPaletteName, Theme>;

/**
 * Default Material 3 theme (`azure-blue`), preserved for backwards compatibility.
 */
export const magicMuiTheme: Theme = MAGIC_MUI_THEMES['azure-blue'];

/** Material 3 color role quartet (`main` / `contrastText` / `container` / `onContainer`) resolved for one `ColorIntent`. */
export interface MagicResolvedIntentColors {
  main: string;
  contrastText: string;
  container: string;
  onContainer: string;
}

/**
 * Resolves the active Material 3 `main`, `contrastText`, `container`, and `onContainer`
 * tokens for a given `ColorIntent`, with safe fallback if used inside a plain MUI theme.
 */
export function resolveMagicIntentColors(
  theme: Theme,
  color: ColorIntent = 'primary',
): MagicResolvedIntentColors {
  const paletteEntry = theme.palette[color] ?? theme.palette.primary;
  const fallbackTheme =
    theme.palette.mode === 'dark'
      ? MAGIC_MUI_THEMES['dark-theme']
      : MAGIC_MUI_THEMES['azure-blue'];
  const magic = theme.palette.magic ?? fallbackTheme.palette.magic;

  return {
    main: paletteEntry.main,
    contrastText: paletteEntry.contrastText,
    container: magic.container[color],
    onContainer: magic.onContainer[color],
  };
}

/** Props for `MagicMuiThemeProvider`. */
export interface MagicMuiThemeProviderProps {
  /** Named Material 3 palette to apply when `theme` is not explicitly provided. */
  palette?: MagicPaletteName;
  /** Optional custom MUI `Theme` override. Takes precedence over `palette`. */
  theme?: Theme;
  /** Whether to render MUI's `<CssBaseline />`. Defaults to `true`. */
  withCssBaseline?: boolean;
  /** Subtree rendered within the MUI theme provider. */
  children: ReactNode;
}

/**
 * Provides a Material 3 Magic MUI theme (built-in themes or a custom `Theme`).
 */
export function MagicMuiThemeProvider({
  palette = 'azure-blue',
  theme,
  withCssBaseline = true,
  children,
}: MagicMuiThemeProviderProps) {
  const resolvedTheme = theme ?? MAGIC_MUI_THEMES[palette];

  return (
    <ThemeProvider theme={resolvedTheme}>
      {withCssBaseline ? <CssBaseline /> : null}
      {children}
    </ThemeProvider>
  );
}
