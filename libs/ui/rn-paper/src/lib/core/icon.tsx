import {
  createContext,
  useContext,
  type ComponentProps,
  type ComponentType,
  type ReactNode,
} from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {
  Platform,
  StyleSheet,
  Text,
  type ColorValue,
  type StyleProp,
  type TextStyle,
} from 'react-native';
import { useTheme, type ButtonProps, type MD3Theme } from 'react-native-paper';

/** Icon source type accepted by React Native Paper components (`ButtonProps["icon"]`). */
export type PaperIconSource = NonNullable<ButtonProps['icon']>;

/** A Material Icon name or a custom React node. */
export type MagicIconValue = string | ReactNode;

/** Props for `MagicIcon`, the Material Icons renderer shared by every rn-paper atom. */
export interface MagicIconProps {
  /** Material Icon name (snake_case or kebab-case) or custom ReactNode. */
  icon: MagicIconValue;
  /** Icon size in logical pixels. Defaults to `18`. */
  size?: number;
  /** Explicit foreground color override; defaults to `theme.colors.onSurface`. */
  color?: ColorValue;
  /** Accessible label; when omitted, the icon is treated as decorative. */
  accessibilityLabel?: string;
  /** Deterministic test selector forwarded to the rendered element. */
  testID?: string;
  /** Optional text/icon style overrides. */
  style?: StyleProp<TextStyle>;
}

const PAPER_TO_MATERIAL_LIGATURE_MAP: Readonly<Record<string, string>> = {
  magnify: 'search',
  'arrow-left': 'arrow_back',
  'arrow-right': 'arrow_forward',
  'chevron-left': 'chevron_left',
  'chevron-right': 'chevron_right',
  'chevron-down': 'expand_more',
  'chevron-up': 'expand_less',
  'menu-down': 'arrow_drop_down',
  'menu-up': 'arrow_drop_up',
  'close-circle': 'cancel',
  'alert-circle': 'error',
  information: 'info',
  'check-circle': 'check_circle',
  eye: 'visibility',
  'eye-off': 'visibility_off',
  calendar: 'calendar_today',
  plus: 'add',
  minus: 'remove',
  'dots-vertical': 'more_vert',
  'dots-horizontal': 'more_horiz',
  'star-outline': 'star_border',
  'star-half-full': 'star_half',
};

/** Material Icons family a theme renders string icons with. */
export type MagicIconStyle = 'filled' | 'outlined' | 'rounded' | 'sharp';

/** Web font family for each {@link MagicIconStyle}. */
export const MAGIC_ICON_STYLE_FONT_FAMILY: Readonly<
  Record<MagicIconStyle, string>
> = {
  filled: '"Material Icons"',
  outlined: '"Material Icons Outlined"',
  rounded: '"Material Icons Round"',
  sharp: '"Material Icons Sharp"',
};

/**
 * Active theme icon style, provided by `MagicPaperProvider`. Defaults to `filled`.
 * Only React Native Web switches family; native renders `@expo/vector-icons` filled glyphs.
 */
export const MagicIconStyleContext = createContext<MagicIconStyle>('filled');

const WEB_FONT_STYLESHEETS: Readonly<Record<string, string>> = {
  'magic-material-icons-font':
    'https://fonts.googleapis.com/icon?family=Material+Icons|Material+Icons+Outlined|Material+Icons+Round|Material+Icons+Sharp',
  'magic-theme-fonts':
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,100..900&family=Inter:wght@100..900&family=Plus+Jakarta+Sans:wght@200..800&family=Roboto:wght@100..900&family=Space+Grotesk:wght@300..700&display=swap',
};

const webIconFamilyStyles = StyleSheet.create({
  filled: { fontFamily: MAGIC_ICON_STYLE_FONT_FAMILY.filled },
  outlined: { fontFamily: MAGIC_ICON_STYLE_FONT_FAMILY.outlined },
  rounded: { fontFamily: MAGIC_ICON_STYLE_FONT_FAMILY.rounded },
  sharp: { fontFamily: MAGIC_ICON_STYLE_FONT_FAMILY.sharp },
});

const styles = StyleSheet.create({
  base: {
    textAlign: 'center',
    includeFontPadding: false,
  },
  webMaterialIcons: {
    fontFamily: '"Material Icons"',
    fontWeight: 'normal',
    fontStyle: 'normal',
  },
});

/**
 * Injects the Google Fonts stylesheets for every Material Icons family and theme typeface on web if not already present,
 * ensuring `MagicIcon` and `MagicPaperProvider` render icon ligatures in web apps
 * (such as `sandbox-expo` web) without manual HTML setup.
 */
export function ensureWebMaterialIconsFont(): void {
  if (
    Platform.OS !== 'web' ||
    typeof document === 'undefined' ||
    !document.head
  ) {
    return;
  }
  for (const [id, href] of Object.entries(WEB_FONT_STYLESHEETS)) {
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }
  }
}

/**
 * Normalizes React Native Paper / MaterialCommunityIcons aliases and kebab-case
 * icon names into standard `Material Icons` snake_case ligatures.
 */
export function normalizeMaterialIconLigature(name: string): string {
  const trimmed = name.trim();
  const mapped = PAPER_TO_MATERIAL_LIGATURE_MAP[trimmed];
  if (mapped) {
    return mapped;
  }
  return trimmed.includes('-') ? trimmed.replace(/-/g, '_') : trimmed;
}

/**
 * Normalizes a Material Icon identifier to the hyphenated glyph key expected by
 * `@expo/vector-icons/MaterialIcons` on native iOS and Android.
 */
export function normalizeNativeMaterialIconName(
  name: string,
): ComponentProps<typeof MaterialIcons>['name'] {
  return normalizeMaterialIconLigature(name).replace(
    /_/g,
    '-',
  ) as ComponentProps<typeof MaterialIcons>['name'];
}

const NativeMaterialIconsComponent = MaterialIcons as unknown as
  | ComponentType<ComponentProps<typeof MaterialIcons>>
  | null
  | undefined;

/**
 * Renders a Material Icon across both Expo Native (`@expo/vector-icons/MaterialIcons`)
 * and React Native Web (`Material Icons` ligature font), or passes a custom `ReactNode`
 * through directly without introducing invalid RN `Text` nesting.
 */
export function MagicIcon({
  icon,
  size = 18,
  color,
  accessibilityLabel,
  testID,
  style,
}: MagicIconProps) {
  const theme = useTheme<MD3Theme>();
  const iconStyle = useContext(MagicIconStyleContext);

  if (icon === null || icon === undefined || icon === false || icon === '') {
    return null;
  }

  if (typeof icon === 'string') {
    const resolvedColor = color ?? theme.colors.onSurface;
    const isDecorative = !accessibilityLabel;

    /* v8 ignore next 16 -- native iOS/Android vector icon branch (Vitest runs under RN-Web) */
    if (Platform.OS !== 'web' && NativeMaterialIconsComponent) {
      return (
        <NativeMaterialIconsComponent
          name={normalizeNativeMaterialIconName(icon)}
          size={size}
          color={resolvedColor}
          testID={testID}
          accessible={!isDecorative}
          accessibilityLabel={accessibilityLabel}
          accessibilityElementsHidden={isDecorative}
          importantForAccessibility={
            isDecorative ? 'no-hide-descendants' : 'auto'
          }
          style={style}
        />
      );
    }

    ensureWebMaterialIconsFont();
    const ligature = normalizeMaterialIconLigature(icon);

    return (
      <Text
        testID={testID}
        accessible={!isDecorative}
        accessibilityLabel={accessibilityLabel}
        accessibilityElementsHidden={isDecorative}
        importantForAccessibility={
          isDecorative ? 'no-hide-descendants' : 'auto'
        }
        style={[
          styles.base,
          Platform.OS === 'web' ? styles.webMaterialIcons : undefined,
          Platform.OS === 'web' ? webIconFamilyStyles[iconStyle] : undefined,
          {
            fontSize: size,
            lineHeight: size,
            color: resolvedColor,
          },
          style,
        ]}
      >
        {ligature}
      </Text>
    );
  }

  return icon;
}

/**
 * Converts a `MagicIconValue` (string icon name or custom `ReactNode`) into a
 * React Native Paper `IconSource` render function.
 */
export function renderPaperIcon(
  icon: MagicIconValue | undefined,
  fallbackSize = 18,
): PaperIconSource | undefined {
  if (icon === undefined || icon === null || icon === false || icon === '') {
    return undefined;
  }

  return ({ size, color }) => (
    <MagicIcon icon={icon} size={size || fallbackSize} color={color} />
  );
}
