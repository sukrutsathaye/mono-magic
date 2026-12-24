import { cleanup, render, screen } from '@testing-library/react';
import { Platform, Text } from 'react-native';
import { Icon as PaperIcon, PaperProvider } from 'react-native-paper';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ColorIntent } from '@mono-magic/atomic-design-interfaces';
import {
  normalizeMaterialIconLigature,
  normalizeNativeMaterialIconName,
} from '../core/icon';
import {
  createMagicPaperTheme,
  getMagicPaperSemanticColors,
  MAGIC_PAPER_PALETTE_OPTIONS,
  MAGIC_PAPER_SHAPE_RADIUS,
  MAGIC_PAPER_SIZE_METRICS,
  MAGIC_PAPER_THEME_TOKENS,
  MAGIC_PAPER_THEMES,
  magicPaperTheme,
  MagicPaperProvider,
  resolveMagicPaperIntent,
  useMagicPaperColors,
  type MagicPaperPaletteName,
} from './paper-theme';

afterEach(cleanup);

function ThemeProbe({ intent = 'primary' }: { intent?: ColorIntent }) {
  const { theme, semantic, dark, resolveIntent } = useMagicPaperColors();
  const resolved = resolveIntent(intent);
  return (
    <>
      <Text testID="probe-primary">{theme.colors.primary}</Text>
      <Text testID="probe-surface">{theme.colors.surface}</Text>
      <Text testID="probe-dark">{String(dark)}</Text>
      <Text testID="probe-success">{semantic.success.main}</Text>
      <Text testID="probe-warning">{semantic.warning.main}</Text>
      <Text testID="probe-intent-main">{resolved.main}</Text>
      <Text testID="probe-intent-onMain">{resolved.onMain}</Text>
      <Text testID="probe-intent-container">{resolved.container}</Text>
      <Text testID="probe-intent-onContainer">{resolved.onContainer}</Text>
    </>
  );
}

describe('paper-theme (Material 3 palettes & semantic tokens)', () => {
  const expectedPalettes: Array<{
    name: MagicPaperPaletteName;
    dark: boolean;
    primary: string;
    surface: string;
    error: string;
  }> = [
    {
      name: 'azure-blue',
      dark: false,
      primary: '#055ac2',
      surface: '#faf9fe',
      error: '#ba1a1a',
    },
    {
      name: 'light-theme',
      dark: false,
      primary: '#693ed5',
      surface: '#fdf7ff',
      error: '#ba1a1a',
    },
    {
      name: 'dark-theme',
      dark: true,
      primary: '#57df8d',
      surface: '#101411',
      error: '#ffb4ab',
    },
    {
      name: 'rose-red',
      dark: false,
      primary: '#b5185e',
      surface: '#fff8f8',
      error: '#ba1a1a',
    },
    {
      name: 'cyan-orange',
      dark: true,
      primary: '#49d7f4',
      surface: '#0f1416',
      error: '#ffb4ab',
    },
    {
      name: 'orange-red',
      dark: false,
      primary: '#9a460d',
      surface: '#fff8f6',
      error: '#ba1a1a',
    },
    {
      name: 'magenta-violet',
      dark: true,
      primary: '#fface9',
      surface: '#181216',
      error: '#ffb4ab',
    },
    {
      name: 'emerald-forest',
      dark: false,
      primary: '#136c48',
      surface: '#fff8ef',
      error: '#ba1a1a',
    },
    {
      name: 'midnight-violet',
      dark: true,
      primary: '#d0bcff',
      surface: '#131316',
      error: '#ffb4ab',
    },
    {
      name: 'nordic-slate',
      dark: false,
      primary: '#4b6078',
      surface: '#faf9fb',
      error: '#ba1a1a',
    },
    {
      name: 'amber-copper',
      dark: true,
      primary: '#ffb94c',
      surface: '#1b110a',
      error: '#ffb4ab',
    },
  ];

  it.each(expectedPalettes)(
    'defines exact MD3 tokens for $name palette',
    ({ name, dark, primary, surface, error }) => {
      const theme = createMagicPaperTheme(name);
      expect(theme).toBe(MAGIC_PAPER_THEMES[name]);
      expect(theme.dark).toBe(dark);
      expect(theme.colors.primary).toBe(primary);
      expect(theme.colors.surface).toBe(surface);
      expect(theme.colors.background).toBe(surface);
      expect(theme.colors.error).toBe(error);
      expect(theme.colors.onBackground).toBe(theme.colors.onSurface);
      expect(theme.roundness).toBe(MAGIC_PAPER_THEME_TOKENS[name].roundness);
      expect(theme.magic).toBe(MAGIC_PAPER_THEME_TOKENS[name]);
    }
  );

  it('defaults createMagicPaperTheme and magicPaperTheme to azure-blue', () => {
    expect(createMagicPaperTheme()).toBe(MAGIC_PAPER_THEMES['azure-blue']);
    expect(magicPaperTheme).toBe(MAGIC_PAPER_THEMES['azure-blue']);
    expect(MAGIC_PAPER_PALETTE_OPTIONS).toHaveLength(11);
  });

  it('exposes exact size metrics and shape radii', () => {
    expect(MAGIC_PAPER_SIZE_METRICS).toEqual({
      xs: { height: 28, fontSize: 12, iconSize: 16, paddingHorizontal: 12 },
      sm: { height: 32, fontSize: 13, iconSize: 18, paddingHorizontal: 14 },
      md: { height: 40, fontSize: 14, iconSize: 18, paddingHorizontal: 24 },
      lg: { height: 48, fontSize: 16, iconSize: 22, paddingHorizontal: 28 },
      xl: { height: 56, fontSize: 18, iconSize: 24, paddingHorizontal: 32 },
    });
    expect(MAGIC_PAPER_SHAPE_RADIUS).toEqual({
      default: 12,
      square: 0,
      rounded: 8,
      pill: 999,
    });
  });

  it('resolves all 7 ColorIntent tokens for light and dark themes', () => {
    const lightTheme = createMagicPaperTheme('azure-blue');
    const darkTheme = createMagicPaperTheme('dark-theme');

    expect(resolveMagicPaperIntent('primary', lightTheme)).toEqual({
      main: '#055ac2',
      onMain: '#ffffff',
      container: '#d8e2ff',
      onContainer: '#004395',
    });
    expect(resolveMagicPaperIntent('secondary', lightTheme)).toEqual({
      main: '#575e71',
      onMain: '#ffffff',
      container: '#dbe2f9',
      onContainer: '#3f4759',
    });
    expect(resolveMagicPaperIntent('tertiary', lightTheme)).toEqual({
      main: '#8b5000',
      onMain: '#ffffff',
      container: '#ffdcbe',
      onContainer: '#6a3c00',
    });
    expect(resolveMagicPaperIntent('error', lightTheme)).toEqual({
      main: '#ba1a1a',
      onMain: '#ffffff',
      container: '#ffdad6',
      onContainer: '#410002',
    });
    expect(resolveMagicPaperIntent('success', lightTheme)).toEqual({
      main: '#1b6e3a',
      onMain: '#ffffff',
      container: '#a0f5b4',
      onContainer: '#00210c',
    });
    expect(resolveMagicPaperIntent('warning', lightTheme)).toEqual({
      main: '#8a5100',
      onMain: '#ffffff',
      container: '#ffdcbd',
      onContainer: '#2d1600',
    });
    expect(resolveMagicPaperIntent('neutral', lightTheme)).toEqual({
      main: lightTheme.colors.onSurfaceVariant,
      onMain: lightTheme.colors.surface,
      container: lightTheme.colors.surfaceVariant,
      onContainer: lightTheme.colors.onSurface,
    });

    expect(resolveMagicPaperIntent('success', darkTheme)).toEqual({
      main: '#7fdc99',
      onMain: '#00391a',
      container: '#00522a',
      onContainer: '#a0f5b4',
    });
    expect(resolveMagicPaperIntent('warning', darkTheme)).toEqual({
      main: '#ffb870',
      onMain: '#4a2800',
      container: '#693c00',
      onContainer: '#ffdcbd',
    });
    expect(getMagicPaperSemanticColors(false).success.main).toBe('#1b6e3a');
    expect(getMagicPaperSemanticColors(true).warning.main).toBe('#ffb870');
  });

  it('provides palette theme and semantic colors via MagicPaperProvider', () => {
    render(
      <MagicPaperProvider palette="cyan-orange">
        <ThemeProbe intent="success" />
      </MagicPaperProvider>
    );

    expect(screen.getByTestId('probe-primary').textContent).toBe('#49d7f4');
    expect(screen.getByTestId('probe-surface').textContent).toBe('#0f1416');
    expect(screen.getByTestId('probe-dark').textContent).toBe('true');
    expect(screen.getByTestId('probe-success').textContent).toBe('#7fdc99');
    expect(screen.getByTestId('probe-warning').textContent).toBe('#ffb870');
    expect(screen.getByTestId('probe-intent-main').textContent).toBe('#7fdc99');
    expect(screen.getByTestId('probe-intent-onMain').textContent).toBe(
      '#00391a'
    );
  });

  it('respects explicit theme override over palette prop', () => {
    const customTheme = createMagicPaperTheme('rose-red');
    render(
      <MagicPaperProvider palette="dark-theme" theme={customTheme}>
        <ThemeProbe intent="warning" />
      </MagicPaperProvider>
    );

    expect(screen.getByTestId('probe-primary').textContent).toBe('#b5185e');
    expect(screen.getByTestId('probe-dark').textContent).toBe('false');
    expect(screen.getByTestId('probe-intent-main').textContent).toBe('#8a5100');
  });

  it('falls back cleanly when useMagicPaperColors runs under bare PaperProvider', () => {
    render(
      <PaperProvider theme={createMagicPaperTheme('magenta-violet')}>
        <ThemeProbe intent="success" />
      </PaperProvider>
    );

    expect(screen.getByTestId('probe-dark').textContent).toBe('true');
    expect(screen.getByTestId('probe-intent-main').textContent).toBe('#7fdc99');
  });

  it('gives each theme its own typefaces, icon style and roundness', () => {
    expect(MAGIC_PAPER_THEME_TOKENS['dark-theme']).toMatchObject({
      iconStyle: 'sharp',
      roundness: 4,
    });
    expect(MAGIC_PAPER_THEME_TOKENS['rose-red'].displayFontFamily).toContain(
      'Fraunces'
    );
    expect(MAGIC_PAPER_THEME_TOKENS['nordic-slate'].roundness).toBe(6);

    if (Platform.OS === 'web') {
      const terminal = createMagicPaperTheme('dark-theme');
      expect(terminal.fonts.bodyMedium.fontFamily).toContain('Inter');
      expect(terminal.fonts.headlineLarge.fontFamily).toContain(
        'Space Grotesk'
      );

      render(
        <MagicPaperProvider palette="dark-theme">
          <PaperIcon source="search" size={20} testID="sharp-icon" />
        </MagicPaperProvider>
      );
      const sheetCss = Array.from(
        (
          document.getElementById(
            'react-native-stylesheet'
          ) as HTMLStyleElement | null
        )?.sheet?.cssRules ?? []
      )
        .map((rule) => rule.cssText)
        .join('\n');
      expect(screen.getByTestId('sharp-icon').textContent).toBe('search');
      expect(sheetCss).toContain('Material Icons Sharp');
      expect(document.getElementById('magic-theme-fonts')).toBeTruthy();
    }
  });

  it('renders Material Icons ligatures via default PaperProvider settings and allows custom settings', () => {
    const { rerender } = render(
      <MagicPaperProvider palette="azure-blue">
        <PaperIcon source="search" size={20} testID="paper-default-icon" />
      </MagicPaperProvider>
    );

    const icon = screen.getByTestId('paper-default-icon');
    expect(icon.textContent).toBe('search');
    expect(icon.style.fontSize).toBe('20px');
    expect(icon.style.lineHeight).toBe('20px');
    if (Platform.OS === 'web') {
      const styleEl = document.getElementById(
        'react-native-stylesheet'
      ) as HTMLStyleElement | null;
      const sheetCss = Array.from(styleEl?.sheet?.cssRules ?? [])
        .map((rule) => rule.cssText)
        .join('\n');
      const fontFamilyClass = Array.from(icon.classList).find((cls) =>
        cls.startsWith('r-fontFamily-')
      );
      expect(fontFamilyClass).toBeTruthy();
      expect(sheetCss).toContain(`.${fontFamilyClass}`);
      expect(sheetCss).toContain('Material Icons');
    }

    const customIcon = vi.fn(({ name }: { name: string }) => (
      <Text testID="custom-settings-icon">{`custom:${name}`}</Text>
    ));

    rerender(
      <MagicPaperProvider settings={{ icon: customIcon }}>
        <PaperIcon source="home" size={24} />
      </MagicPaperProvider>
    );

    expect(customIcon).toHaveBeenCalled();
    expect(screen.getByTestId('custom-settings-icon').textContent).toBe(
      'custom:home'
    );
  });

  it('normalizes Paper icon aliases for both web ligatures and native MaterialIcons', () => {
    expect(normalizeMaterialIconLigature('magnify')).toBe('search');
    expect(normalizeMaterialIconLigature('touch-app')).toBe('touch_app');
    expect(normalizeMaterialIconLigature('star_border')).toBe('star_border');
    expect(normalizeNativeMaterialIconName('magnify')).toBe('search');
    expect(normalizeNativeMaterialIconName('star_border')).toBe('star-border');

    render(
      <MagicPaperProvider palette="azure-blue">
        <PaperIcon source="magnify" size={18} testID="paper-magnify-icon" />
      </MagicPaperProvider>
    );
    expect(screen.getByTestId('paper-magnify-icon').textContent).toBe('search');
    if (Platform.OS === 'web') {
      expect(document.getElementById('magic-material-icons-font')).toBeTruthy();
    }
  });
});
