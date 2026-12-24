import { describe, expect, it } from 'vitest';
import type {
  AtomicSize,
  ColorIntent,
} from '@mono-magic/atomic-design-interfaces';
import {
  MAGIC_VUETIFY_THEME_COLORS,
  mapAtomicSizeToDensity,
  mapAtomicSizeToVuetify,
  mapColorIntentToVuetify,
  normalizeMdiIcon,
} from './theme';
import {
  createMagicVuetify,
  MAGIC_VUETIFY_PALETTES,
  MAGIC_VUETIFY_THEME_TOKENS,
  resolveMagicVuetifyTheme,
} from './vuetify';

describe('vue-vuetify theme helpers', () => {
  it('maps every AtomicSize to a Vuetify size token', () => {
    const expected: Record<AtomicSize, string> = {
      xs: 'x-small',
      sm: 'small',
      md: 'default',
      lg: 'large',
      xl: 'x-large',
    };

    (Object.keys(expected) as AtomicSize[]).forEach((size) => {
      expect(mapAtomicSizeToVuetify(size)).toBe(expected[size]);
    });
    expect(mapAtomicSizeToVuetify()).toBe('default');
  });

  it('maps every AtomicSize to a Vuetify density token', () => {
    expect(mapAtomicSizeToDensity('xs')).toBe('compact');
    expect(mapAtomicSizeToDensity('sm')).toBe('compact');
    expect(mapAtomicSizeToDensity('md')).toBe('comfortable');
    expect(mapAtomicSizeToDensity('lg')).toBe('default');
    expect(mapAtomicSizeToDensity('xl')).toBe('default');
    expect(mapAtomicSizeToDensity()).toBe('comfortable');
  });

  it('maps every ColorIntent to a registered Vuetify theme color', () => {
    const intents: ColorIntent[] = [
      'primary',
      'secondary',
      'tertiary',
      'success',
      'warning',
      'error',
      'neutral',
    ];

    for (const intent of intents) {
      const token = mapColorIntentToVuetify(intent);
      expect(token).toBe(intent);
      expect(MAGIC_VUETIFY_THEME_COLORS.light[intent]).toBeTruthy();
      expect(MAGIC_VUETIFY_THEME_COLORS.dark[intent]).toBeTruthy();
    }
    expect(mapColorIntentToVuetify()).toBe('primary');
  });

  it('normalizes icon names to Vuetify MDI format', () => {
    expect(normalizeMdiIcon()).toBeUndefined();
    expect(normalizeMdiIcon('   ')).toBeUndefined();
    expect(normalizeMdiIcon('home')).toBe('mdi-home');
    expect(normalizeMdiIcon('mdi-star')).toBe('mdi-star');
    expect(normalizeMdiIcon('$close')).toBe('$close');
  });

  it('creates a configured Vuetify 3 plugin instance with magic themes', () => {
    const vuetify = createMagicVuetify();
    expect(vuetify).toBeDefined();
    expect(typeof vuetify.install).toBe('function');
  });

  it('resolves dark, light, named Material 3 palettes, and unknown fallback themes', () => {
    expect(resolveMagicVuetifyTheme('dark')).toBe('magicDark');
    expect(resolveMagicVuetifyTheme('magicDark')).toBe('magicDark');
    expect(resolveMagicVuetifyTheme('light')).toBe('magicLight');
    expect(resolveMagicVuetifyTheme('magicLight')).toBe('magicLight');
    for (const palette of Object.keys(MAGIC_VUETIFY_PALETTES)) {
      expect(resolveMagicVuetifyTheme(palette)).toBe(palette);
    }
    expect(resolveMagicVuetifyTheme('unknown-palette')).toBe('magicLight');
    expect(resolveMagicVuetifyTheme(undefined)).toBe('magicLight');
  });

  it('defines 11 named themes with colors, typefaces, icon style and radius', () => {
    const names = Object.keys(MAGIC_VUETIFY_PALETTES);
    expect(names).toHaveLength(11);
    expect(Object.keys(MAGIC_VUETIFY_THEME_TOKENS)).toEqual(names);

    for (const name of names as (keyof typeof MAGIC_VUETIFY_PALETTES)[]) {
      const tokens = MAGIC_VUETIFY_THEME_TOKENS[name];
      expect(MAGIC_VUETIFY_PALETTES[name].variables).toEqual({
        'magic-font-body': tokens.bodyFontFamily,
        'magic-font-display': tokens.displayFontFamily,
        'magic-radius': `${tokens.radius}px`,
        'magic-icon-style': tokens.iconStyle,
      });
    }

    const terminal = MAGIC_VUETIFY_PALETTES['dark-theme'];
    expect(terminal.dark).toBe(true);
    expect(terminal.colors?.primary).toBe('#57df8d');
    expect(MAGIC_VUETIFY_THEME_TOKENS['dark-theme']).toMatchObject({
      iconStyle: 'sharp',
      radius: 4,
    });
    expect(MAGIC_VUETIFY_PALETTES['nordic-slate'].dark).toBe(false);
  });
});
