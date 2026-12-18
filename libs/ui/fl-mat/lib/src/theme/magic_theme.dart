/// Material 3 theme palettes, semantic color tokens, size metrics, and shape
/// helpers for `fl_mat`, aligned with the 11 cross-library Mono-Magic themes.
library;

import 'package:flutter/material.dart';

import '../interfaces/atomic_interfaces.dart';

/// Material Icons family a theme prefers for its iconography.
enum MagicIconStyle {
  /// Solid glyphs (`Icons.home`).
  filled,

  /// Outlined glyphs (`Icons.home_outlined`).
  outlined,

  /// Rounded glyphs (`Icons.home_rounded`).
  rounded,

  /// Sharp glyphs (`Icons.home_sharp`).
  sharp,
}

/// Named Material 3 themes matching the cross-library Mono-Magic design system.
///
/// Each theme owns its color roles, typefaces, icon style, and base corner
/// radius. Typefaces other than the platform default must be bundled by the
/// host application (for example through `pubspec.yaml` fonts); Flutter falls
/// back to the platform font when a family is not registered.
enum MagicPaletteName {
  /// Azure: The dependable default for everyday product UI: clear-sky blue with a warm amber accent.
  azureBlue(
    id: 'azure-blue',
    displayName: 'Azure (Light)',
    description:
        'The dependable default for everyday product UI: clear-sky blue with a warm amber accent.',
    brightness: Brightness.light,
    bodyFontFamily: 'Roboto',
    displayFontFamily: 'Roboto',
    iconStyle: MagicIconStyle.filled,
    radius: 12,
  ),

  /// Iris: Friendly and creative: iris violet with an apricot accent for consumer and onboarding flows.
  lightTheme(
    id: 'light-theme',
    displayName: 'Iris (Light)',
    description:
        'Friendly and creative: iris violet with an apricot accent for consumer and onboarding flows.',
    brightness: Brightness.light,
    bodyFontFamily: 'Plus Jakarta Sans',
    displayFontFamily: 'Plus Jakarta Sans',
    iconStyle: MagicIconStyle.rounded,
    radius: 16,
  ),

  /// Terminal: A focused dark workspace for developer and operations tools: phosphor green with terminal amber.
  darkTheme(
    id: 'dark-theme',
    displayName: 'Terminal (Dark)',
    description:
        'A focused dark workspace for developer and operations tools: phosphor green with terminal amber.',
    brightness: Brightness.dark,
    bodyFontFamily: 'Inter',
    displayFontFamily: 'Space Grotesk',
    iconStyle: MagicIconStyle.sharp,
    radius: 4,
  ),

  /// Rosewood: Editorial and expressive: deep rose with a brick accent for lifestyle, beauty and publishing.
  roseRed(
    id: 'rose-red',
    displayName: 'Rosewood (Light)',
    description:
        'Editorial and expressive: deep rose with a brick accent for lifestyle, beauty and publishing.',
    brightness: Brightness.light,
    bodyFontFamily: 'Inter',
    displayFontFamily: 'Fraunces',
    iconStyle: MagicIconStyle.outlined,
    radius: 20,
  ),

  /// Deep Sea: High-contrast dark for dashboards and analytics: luminous cyan balanced by a complementary orange.
  cyanOrange(
    id: 'cyan-orange',
    displayName: 'Deep Sea (Dark)',
    description:
        'High-contrast dark for dashboards and analytics: luminous cyan balanced by a complementary orange.',
    brightness: Brightness.dark,
    bodyFontFamily: 'Inter',
    displayFontFamily: 'Inter',
    iconStyle: MagicIconStyle.outlined,
    radius: 8,
  ),

  /// Terracotta: Warm and welcoming: burnt orange on cream surfaces for food, hospitality and commerce.
  orangeRed(
    id: 'orange-red',
    displayName: 'Terracotta (Light)',
    description:
        'Warm and welcoming: burnt orange on cream surfaces for food, hospitality and commerce.',
    brightness: Brightness.light,
    bodyFontFamily: 'Plus Jakarta Sans',
    displayFontFamily: 'Fraunces',
    iconStyle: MagicIconStyle.rounded,
    radius: 16,
  ),

  /// Nebula: Vivid night mode for media and entertainment: glowing magenta with a violet accent.
  magentaViolet(
    id: 'magenta-violet',
    displayName: 'Nebula (Dark)',
    description:
        'Vivid night mode for media and entertainment: glowing magenta with a violet accent.',
    brightness: Brightness.dark,
    bodyFontFamily: 'Plus Jakarta Sans',
    displayFontFamily: 'Space Grotesk',
    iconStyle: MagicIconStyle.rounded,
    radius: 20,
  ),

  /// Emerald Forest: Calm and grounded: pine green, sage and clay on warm paper for wellbeing, finance and sustainability.
  emeraldForest(
    id: 'emerald-forest',
    displayName: 'Emerald Forest (Light)',
    description:
        'Calm and grounded: pine green, sage and clay on warm paper for wellbeing, finance and sustainability.',
    brightness: Brightness.light,
    bodyFontFamily: 'Inter',
    displayFontFamily: 'Fraunces',
    iconStyle: MagicIconStyle.outlined,
    radius: 12,
  ),

  /// Midnight Violet: Obsidian canvas with electric violet and neon teal for bold, technical, cyberpunk-leaning products.
  midnightViolet(
    id: 'midnight-violet',
    displayName: 'Midnight Violet (Dark)',
    description:
        'Obsidian canvas with electric violet and neon teal for bold, technical, cyberpunk-leaning products.',
    brightness: Brightness.dark,
    bodyFontFamily: 'Space Grotesk',
    displayFontFamily: 'Space Grotesk',
    iconStyle: MagicIconStyle.sharp,
    radius: 2,
  ),

  /// Nordic Slate: Understated enterprise neutral: cool slate with ice-blue highlights for dense back-office screens.
  nordicSlate(
    id: 'nordic-slate',
    displayName: 'Nordic Slate (Light)',
    description:
        'Understated enterprise neutral: cool slate with ice-blue highlights for dense back-office screens.',
    brightness: Brightness.light,
    bodyFontFamily: 'Inter',
    displayFontFamily: 'Inter',
    iconStyle: MagicIconStyle.outlined,
    radius: 6,
  ),

  /// Amber Copper: Espresso-dark surfaces with rich amber and copper for premium, crafted, late-evening experiences.
  amberCopper(
    id: 'amber-copper',
    displayName: 'Amber Copper (Dark)',
    description:
        'Espresso-dark surfaces with rich amber and copper for premium, crafted, late-evening experiences.',
    brightness: Brightness.dark,
    bodyFontFamily: 'Roboto',
    displayFontFamily: 'Fraunces',
    iconStyle: MagicIconStyle.filled,
    radius: 12,
  );

  const MagicPaletteName({
    required this.id,
    required this.displayName,
    required this.description,
    required this.brightness,
    required this.bodyFontFamily,
    required this.displayFontFamily,
    required this.iconStyle,
    required this.radius,
  });

  /// Kebab-case theme identifier matching `ng-mat` / Storybook theme globals.
  final String id;

  /// Human-readable theme title displayed in Widgetbook theme selectors.
  final String displayName;

  /// What the theme is designed for.
  final String description;

  /// Whether this theme renders in light or dark mode.
  final Brightness brightness;

  /// Font family for body copy, labels, and controls.
  final String bodyFontFamily;

  /// Font family for display, headline, and large title text.
  final String displayFontFamily;

  /// Material Icons style this theme prefers.
  final MagicIconStyle iconStyle;

  /// Base corner radius in logical pixels for surfaces and controls.
  final double radius;
}

/// Custom Material 3 [ThemeExtension] carrying semantic `success`, `warning`,
/// and `neutral` color roles not present on standard [ColorScheme].
@immutable
class MagicSemanticColors extends ThemeExtension<MagicSemanticColors> {
  /// Creates a semantic color token extension.
  const MagicSemanticColors({
    required this.success,
    required this.onSuccess,
    required this.successContainer,
    required this.onSuccessContainer,
    required this.warning,
    required this.onWarning,
    required this.warningContainer,
    required this.onWarningContainer,
    required this.neutral,
    required this.onNeutral,
    required this.neutralContainer,
    required this.onNeutralContainer,
  });

  /// Default light-mode semantic tokens.
  static const MagicSemanticColors light = MagicSemanticColors(
    success: Color(0xFF1B6E3A),
    onSuccess: Color(0xFFFFFFFF),
    successContainer: Color(0xFFA0F5B4),
    onSuccessContainer: Color(0xFF00210C),
    warning: Color(0xFF8A5100),
    onWarning: Color(0xFFFFFFFF),
    warningContainer: Color(0xFFFFDCBD),
    onWarningContainer: Color(0xFF2D1600),
    neutral: Color(0xFF44474E),
    onNeutral: Color(0xFFFAF9FD),
    neutralContainer: Color(0xFFE3E2E6),
    onNeutralContainer: Color(0xFF1A1B1F),
  );

  /// Default dark-mode semantic tokens.
  static const MagicSemanticColors dark = MagicSemanticColors(
    success: Color(0xFF7FDC99),
    onSuccess: Color(0xFF00391A),
    successContainer: Color(0xFF00522A),
    onSuccessContainer: Color(0xFFA0F5B4),
    warning: Color(0xFFFFB870),
    onWarning: Color(0xFF4A2800),
    warningContainer: Color(0xFF693C00),
    onWarningContainer: Color(0xFFFFDCBD),
    neutral: Color(0xFFC4C6D0),
    onNeutral: Color(0xFF121410),
    neutralContainer: Color(0xFF333531),
    onNeutralContainer: Color(0xFFE2E3DC),
  );

  /// Creates palette-aware semantic colors from [scheme], binding neutral tokens
  /// directly to the scheme's surface/on-surface roles while preserving exact
  /// light/dark success and warning values.
  factory MagicSemanticColors.forColorScheme(ColorScheme scheme) {
    final base = scheme.brightness == Brightness.dark ? dark : light;
    return base.copyWith(
      neutral: scheme.onSurfaceVariant,
      onNeutral: scheme.surface,
      neutralContainer: scheme.surfaceContainerHighest,
      onNeutralContainer: scheme.onSurface,
    );
  }

  /// Primary success accent color.
  final Color success;

  /// Foreground color displayed on top of [success].
  final Color onSuccess;

  /// Tonal success container fill color.
  final Color successContainer;

  /// Foreground color displayed on top of [successContainer].
  final Color onSuccessContainer;

  /// Primary warning accent color.
  final Color warning;

  /// Foreground color displayed on top of [warning].
  final Color onWarning;

  /// Tonal warning container fill color.
  final Color warningContainer;

  /// Foreground color displayed on top of [warningContainer].
  final Color onWarningContainer;

  /// Neutral emphasis foreground/border color.
  final Color neutral;

  /// Foreground color displayed on top of [neutral].
  final Color onNeutral;

  /// Neutral tonal container fill color.
  final Color neutralContainer;

  /// Foreground color displayed on top of [neutralContainer].
  final Color onNeutralContainer;

  @override
  MagicSemanticColors copyWith({
    Color? success,
    Color? onSuccess,
    Color? successContainer,
    Color? onSuccessContainer,
    Color? warning,
    Color? onWarning,
    Color? warningContainer,
    Color? onWarningContainer,
    Color? neutral,
    Color? onNeutral,
    Color? neutralContainer,
    Color? onNeutralContainer,
  }) {
    return MagicSemanticColors(
      success: success ?? this.success,
      onSuccess: onSuccess ?? this.onSuccess,
      successContainer: successContainer ?? this.successContainer,
      onSuccessContainer: onSuccessContainer ?? this.onSuccessContainer,
      warning: warning ?? this.warning,
      onWarning: onWarning ?? this.onWarning,
      warningContainer: warningContainer ?? this.warningContainer,
      onWarningContainer: onWarningContainer ?? this.onWarningContainer,
      neutral: neutral ?? this.neutral,
      onNeutral: onNeutral ?? this.onNeutral,
      neutralContainer: neutralContainer ?? this.neutralContainer,
      onNeutralContainer: onNeutralContainer ?? this.onNeutralContainer,
    );
  }

  @override
  MagicSemanticColors lerp(
    covariant ThemeExtension<MagicSemanticColors>? other,
    double t,
  ) {
    if (other is! MagicSemanticColors) {
      return this;
    }
    return MagicSemanticColors(
      success: Color.lerp(success, other.success, t) ?? success,
      onSuccess: Color.lerp(onSuccess, other.onSuccess, t) ?? onSuccess,
      successContainer:
          Color.lerp(successContainer, other.successContainer, t) ??
          successContainer,
      onSuccessContainer:
          Color.lerp(onSuccessContainer, other.onSuccessContainer, t) ??
          onSuccessContainer,
      warning: Color.lerp(warning, other.warning, t) ?? warning,
      onWarning: Color.lerp(onWarning, other.onWarning, t) ?? onWarning,
      warningContainer:
          Color.lerp(warningContainer, other.warningContainer, t) ??
          warningContainer,
      onWarningContainer:
          Color.lerp(onWarningContainer, other.onWarningContainer, t) ??
          onWarningContainer,
      neutral: Color.lerp(neutral, other.neutral, t) ?? neutral,
      onNeutral: Color.lerp(onNeutral, other.onNeutral, t) ?? onNeutral,
      neutralContainer:
          Color.lerp(neutralContainer, other.neutralContainer, t) ??
          neutralContainer,
      onNeutralContainer:
          Color.lerp(onNeutralContainer, other.onNeutralContainer, t) ??
          onNeutralContainer,
    );
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) {
      return true;
    }
    return other is MagicSemanticColors &&
        other.success == success &&
        other.onSuccess == onSuccess &&
        other.successContainer == successContainer &&
        other.onSuccessContainer == onSuccessContainer &&
        other.warning == warning &&
        other.onWarning == onWarning &&
        other.warningContainer == warningContainer &&
        other.onWarningContainer == onWarningContainer &&
        other.neutral == neutral &&
        other.onNeutral == onNeutral &&
        other.neutralContainer == neutralContainer &&
        other.onNeutralContainer == onNeutralContainer;
  }

  @override
  int get hashCode => Object.hash(
    success,
    onSuccess,
    successContainer,
    onSuccessContainer,
    warning,
    onWarning,
    warningContainer,
    onWarningContainer,
    neutral,
    onNeutral,
    neutralContainer,
    onNeutralContainer,
  );
}

/// Resolved 4-role color tuple for a given [ColorIntent].
@immutable
class MagicIntentColorSet {
  /// Creates a resolved semantic color tuple.
  const MagicIntentColorSet({
    required this.main,
    required this.onMain,
    required this.container,
    required this.onContainer,
  });

  /// High-emphasis main color (e.g., filled background or active indicator).
  final Color main;

  /// Foreground content color paired with [main].
  final Color onMain;

  /// Medium-emphasis tonal container fill color.
  final Color container;

  /// Foreground content color paired with [container].
  final Color onContainer;

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) {
      return true;
    }
    return other is MagicIntentColorSet &&
        other.main == main &&
        other.onMain == onMain &&
        other.container == container &&
        other.onContainer == onContainer;
  }

  @override
  int get hashCode => Object.hash(main, onMain, container, onContainer);
}

/// Standardized dimensional metrics for an [AtomicSize] step.
@immutable
class MagicSizeMetrics {
  /// Creates a size metric set in logical pixels (dp).
  const MagicSizeMetrics({
    required this.height,
    required this.fontSize,
    required this.iconSize,
    required this.horizontalPadding,
    required this.verticalPadding,
  });

  /// Minimum interactive height in dp.
  final double height;

  /// Label font size in sp.
  final double fontSize;

  /// Leading/trailing icon size in dp.
  final double iconSize;

  /// Horizontal internal padding in dp.
  final double horizontalPadding;

  /// Vertical internal padding in dp.
  final double verticalPadding;

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) {
      return true;
    }
    return other is MagicSizeMetrics &&
        other.height == height &&
        other.fontSize == fontSize &&
        other.iconSize == iconSize &&
        other.horizontalPadding == horizontalPadding &&
        other.verticalPadding == verticalPadding;
  }

  @override
  int get hashCode => Object.hash(
    height,
    fontSize,
    iconSize,
    horizontalPadding,
    verticalPadding,
  );
}

/// Central theme factory and design-token resolver for `fl_mat`.
abstract final class MagicTheme {
  static const Color _lightError = Color(0xFFBA1A1A);
  static const Color _lightOnError = Color(0xFFFFFFFF);
  static const Color _lightErrorContainer = Color(0xFFFFDAD6);
  static const Color _lightOnErrorContainer = Color(0xFF410002);

  static const Color _darkError = Color(0xFFFFB4AB);
  static const Color _darkOnError = Color(0xFF690005);
  static const Color _darkErrorContainer = Color(0xFF93000A);
  static const Color _darkOnErrorContainer = Color(0xFFFFDAD6);

  /// Azure (Light) Material 3 theme.
  static ThemeData get azureBlue => _buildTheme(
    palette: MagicPaletteName.azureBlue,
    seedColor: const Color(0xFF0B5CC4),
    primary: const Color(0xFF055AC2),
    onPrimary: const Color(0xFFFFFFFF),
    primaryContainer: const Color(0xFFD8E2FF),
    onPrimaryContainer: const Color(0xFF004395),
    secondary: const Color(0xFF575E71),
    onSecondary: const Color(0xFFFFFFFF),
    secondaryContainer: const Color(0xFFDBE2F9),
    onSecondaryContainer: const Color(0xFF3F4759),
    tertiary: const Color(0xFF8B5000),
    onTertiary: const Color(0xFFFFFFFF),
    tertiaryContainer: const Color(0xFFFFDCBE),
    onTertiaryContainer: const Color(0xFF6A3C00),
    surface: const Color(0xFFFAF9FE),
    surfaceContainer: const Color(0xFFEEEDF3),
    surfaceContainerHighest: const Color(0xFFE3E2E7),
    onSurface: const Color(0xFF1A1B1F),
    onSurfaceVariant: const Color(0xFF434750),
    outline: const Color(0xFF747781),
    outlineVariant: const Color(0xFFC4C6D1),
  );

  /// Iris (Light) Material 3 theme.
  static ThemeData get lightTheme => _buildTheme(
    palette: MagicPaletteName.lightTheme,
    seedColor: const Color(0xFF6A3FD6),
    primary: const Color(0xFF693ED5),
    onPrimary: const Color(0xFFFFFFFF),
    primaryContainer: const Color(0xFFE8DDFF),
    onPrimaryContainer: const Color(0xFF511CBD),
    secondary: const Color(0xFF615B71),
    onSecondary: const Color(0xFFFFFFFF),
    secondaryContainer: const Color(0xFFE8DEF8),
    onSecondaryContainer: const Color(0xFF494458),
    tertiary: const Color(0xFFA43C25),
    onTertiary: const Color(0xFFFFFFFF),
    tertiaryContainer: const Color(0xFFFFDAD2),
    onTertiaryContainer: const Color(0xFF842510),
    surface: const Color(0xFFFDF7FF),
    surfaceContainer: const Color(0xFFF2ECF4),
    surfaceContainerHighest: const Color(0xFFE6E1E9),
    onSurface: const Color(0xFF1C1B20),
    onSurfaceVariant: const Color(0xFF494551),
    outline: const Color(0xFF7A7582),
    outlineVariant: const Color(0xFFCAC4D2),
  );

  /// Terminal (Dark) Material 3 theme.
  static ThemeData get darkTheme => _buildTheme(
    palette: MagicPaletteName.darkTheme,
    seedColor: const Color(0xFF2FBF71),
    primary: const Color(0xFF57DF8D),
    onPrimary: const Color(0xFF00391C),
    primaryContainer: const Color(0xFF00522B),
    onPrimaryContainer: const Color(0xFF75FCA7),
    secondary: const Color(0xFFB6CCB8),
    onSecondary: const Color(0xFF223527),
    secondaryContainer: const Color(0xFF384B3C),
    onSecondaryContainer: const Color(0xFFD2E8D4),
    tertiary: const Color(0xFFF7BD4F),
    onTertiary: const Color(0xFF422C00),
    tertiaryContainer: const Color(0xFF5F4100),
    onTertiaryContainer: const Color(0xFFFFDEAA),
    surface: const Color(0xFF101411),
    surfaceContainer: const Color(0xFF1D211D),
    surfaceContainerHighest: const Color(0xFF323632),
    onSurface: const Color(0xFFE0E3DD),
    onSurfaceVariant: const Color(0xFFBFC9BE),
    outline: const Color(0xFF8A9389),
    outlineVariant: const Color(0xFF404941),
  );

  /// Rosewood (Light) Material 3 theme.
  static ThemeData get roseRed => _buildTheme(
    palette: MagicPaletteName.roseRed,
    seedColor: const Color(0xFFB0125B),
    primary: const Color(0xFFB5185E),
    onPrimary: const Color(0xFFFFFFFF),
    primaryContainer: const Color(0xFFFFD9E1),
    onPrimaryContainer: const Color(0xFF8E0047),
    secondary: const Color(0xFF74565E),
    onSecondary: const Color(0xFFFFFFFF),
    secondaryContainer: const Color(0xFFFFD9E1),
    onSecondaryContainer: const Color(0xFF5B3F46),
    tertiary: const Color(0xFFA33C2B),
    onTertiary: const Color(0xFFFFFFFF),
    tertiaryContainer: const Color(0xFFFFDAD4),
    onTertiaryContainer: const Color(0xFF832516),
    surface: const Color(0xFFFFF8F8),
    surfaceContainer: const Color(0xFFFBEAEC),
    surfaceContainerHighest: const Color(0xFFEFDFE1),
    onSurface: const Color(0xFF22191B),
    onSurfaceVariant: const Color(0xFF544246),
    outline: const Color(0xFF867276),
    outlineVariant: const Color(0xFFD9C0C5),
  );

  /// Deep Sea (Dark) Material 3 theme.
  static ThemeData get cyanOrange => _buildTheme(
    palette: MagicPaletteName.cyanOrange,
    seedColor: const Color(0xFF00B8D4),
    primary: const Color(0xFF49D7F4),
    onPrimary: const Color(0xFF00363F),
    primaryContainer: const Color(0xFF004E5B),
    onPrimaryContainer: const Color(0xFFA8EDFF),
    secondary: const Color(0xFFB2CBD2),
    onSecondary: const Color(0xFF1C3439),
    secondaryContainer: const Color(0xFF334A50),
    onSecondaryContainer: const Color(0xFFCEE7EE),
    tertiary: const Color(0xFFFFB786),
    onTertiary: const Color(0xFF502400),
    tertiaryContainer: const Color(0xFF723600),
    onTertiaryContainer: const Color(0xFFFFDCC6),
    surface: const Color(0xFF0F1416),
    surfaceContainer: const Color(0xFF1B2122),
    surfaceContainerHighest: const Color(0xFF303637),
    onSurface: const Color(0xFFDEE3E5),
    onSurfaceVariant: const Color(0xFFBCC9CD),
    outline: const Color(0xFF869397),
    outlineVariant: const Color(0xFF3D494C),
  );

  /// Terracotta (Light) Material 3 theme.
  static ThemeData get orangeRed => _buildTheme(
    palette: MagicPaletteName.orangeRed,
    seedColor: const Color(0xFFA04A12),
    primary: const Color(0xFF9A460D),
    onPrimary: const Color(0xFFFFFFFF),
    primaryContainer: const Color(0xFFFFDBCA),
    onPrimaryContainer: const Color(0xFF783200),
    secondary: const Color(0xFF765848),
    onSecondary: const Color(0xFFFFFFFF),
    secondaryContainer: const Color(0xFFFFDBCA),
    onSecondaryContainer: const Color(0xFF5C4032),
    tertiary: const Color(0xFFAE2F32),
    onTertiary: const Color(0xFFFFFFFF),
    tertiaryContainer: const Color(0xFFFFDAD7),
    onTertiaryContainer: const Color(0xFF8C151D),
    surface: const Color(0xFFFFF8F6),
    surfaceContainer: const Color(0xFFFFEAE0),
    surfaceContainerHighest: const Color(0xFFF4DED4),
    onSurface: const Color(0xFF241913),
    onSurfaceVariant: const Color(0xFF574238),
    outline: const Color(0xFF8B7266),
    outlineVariant: const Color(0xFFDFC0B2),
  );

  /// Nebula (Dark) Material 3 theme.
  static ThemeData get magentaViolet => _buildTheme(
    palette: MagicPaletteName.magentaViolet,
    seedColor: const Color(0xFFE85CD0),
    primary: const Color(0xFFFFACE9),
    onPrimary: const Color(0xFF5D0054),
    primaryContainer: const Color(0xFF840077),
    onPrimaryContainer: const Color(0xFFFFD7F1),
    secondary: const Color(0xFFDCBED0),
    onSecondary: const Color(0xFF3E2A38),
    secondaryContainer: const Color(0xFF56404F),
    onSecondaryContainer: const Color(0xFFF9DAED),
    tertiary: const Color(0xFFCEBDFF),
    onTertiary: const Color(0xFF390094),
    tertiaryContainer: const Color(0xFF5028AE),
    onTertiaryContainer: const Color(0xFFE8DDFF),
    surface: const Color(0xFF181216),
    surfaceContainer: const Color(0xFF241E22),
    surfaceContainerHighest: const Color(0xFF3A3337),
    onSurface: const Color(0xFFECDFE5),
    onSurfaceVariant: const Color(0xFFD4C1CC),
    outline: const Color(0xFF9D8C96),
    outlineVariant: const Color(0xFF50434B),
  );

  /// Emerald Forest (Light) Material 3 theme.
  static ThemeData get emeraldForest => _buildTheme(
    palette: MagicPaletteName.emeraldForest,
    seedColor: const Color(0xFF1F6B4A),
    primary: const Color(0xFF136C48),
    onPrimary: const Color(0xFFFFFFFF),
    primaryContainer: const Color(0xFFA2F4C7),
    onPrimaryContainer: const Color(0xFF005234),
    secondary: const Color(0xFF4D6356),
    onSecondary: const Color(0xFFFFFFFF),
    secondaryContainer: const Color(0xFFD0E8D7),
    onSecondaryContainer: const Color(0xFF364B3F),
    tertiary: const Color(0xFF835424),
    onTertiary: const Color(0xFFFFFFFF),
    tertiaryContainer: const Color(0xFFFFDCC0),
    onTertiaryContainer: const Color(0xFF683D0E),
    surface: const Color(0xFFFFF8EF),
    surfaceContainer: const Color(0xFFF5EDDF),
    surfaceContainerHighest: const Color(0xFFE9E2D4),
    onSurface: const Color(0xFF1E1B13),
    onSurfaceVariant: const Color(0xFF4C4635),
    outline: const Color(0xFF7E7763),
    outlineVariant: const Color(0xFFCFC6AF),
  );

  /// Midnight Violet (Dark) Material 3 theme.
  static ThemeData get midnightViolet => _buildTheme(
    palette: MagicPaletteName.midnightViolet,
    seedColor: const Color(0xFF8B5CF6),
    primary: const Color(0xFFD0BCFF),
    onPrimary: const Color(0xFF3C0091),
    primaryContainer: const Color(0xFF5516BE),
    onPrimaryContainer: const Color(0xFFE9DDFF),
    secondary: const Color(0xFFCCC2DB),
    onSecondary: const Color(0xFF332D41),
    secondaryContainer: const Color(0xFF4A4458),
    onSecondaryContainer: const Color(0xFFE8DEF8),
    tertiary: const Color(0xFF3CDDC7),
    onTertiary: const Color(0xFF003731),
    tertiaryContainer: const Color(0xFF005047),
    onTertiaryContainer: const Color(0xFF62FAE3),
    surface: const Color(0xFF131316),
    surfaceContainer: const Color(0xFF1F1F23),
    surfaceContainerHighest: const Color(0xFF343438),
    onSurface: const Color(0xFFE4E1E6),
    onSurfaceVariant: const Color(0xFFC6C5D0),
    outline: const Color(0xFF90909A),
    outlineVariant: const Color(0xFF45464F),
  );

  /// Nordic Slate (Light) Material 3 theme.
  static ThemeData get nordicSlate => _buildTheme(
    palette: MagicPaletteName.nordicSlate,
    seedColor: const Color(0xFF3F5873),
    primary: const Color(0xFF4B6078),
    onPrimary: const Color(0xFFFFFFFF),
    primaryContainer: const Color(0xFFD0E4FF),
    onPrimaryContainer: const Color(0xFF33485F),
    secondary: const Color(0xFF526070),
    onSecondary: const Color(0xFFFFFFFF),
    secondaryContainer: const Color(0xFFD6E4F7),
    onSecondaryContainer: const Color(0xFF3B4857),
    tertiary: const Color(0xFF00658E),
    onTertiary: const Color(0xFFFFFFFF),
    tertiaryContainer: const Color(0xFFC6E7FF),
    onTertiaryContainer: const Color(0xFF004C6C),
    surface: const Color(0xFFFAF9FB),
    surfaceContainer: const Color(0xFFEFEDF0),
    surfaceContainerHighest: const Color(0xFFE3E2E4),
    onSurface: const Color(0xFF1B1C1D),
    onSurfaceVariant: const Color(0xFF43474D),
    outline: const Color(0xFF73777E),
    outlineVariant: const Color(0xFFC3C6CD),
  );

  /// Amber Copper (Dark) Material 3 theme.
  static ThemeData get amberCopper => _buildTheme(
    palette: MagicPaletteName.amberCopper,
    seedColor: const Color(0xFFF5B041),
    primary: const Color(0xFFFFB94C),
    onPrimary: const Color(0xFF442B00),
    primaryContainer: const Color(0xFF624000),
    onPrimaryContainer: const Color(0xFFFFDDB2),
    secondary: const Color(0xFFDDC2A1),
    onSecondary: const Color(0xFF3E2E16),
    secondaryContainer: const Color(0xFF56442A),
    onSecondaryContainer: const Color(0xFFFADEBC),
    tertiary: const Color(0xFFFFB596),
    onTertiary: const Color(0xFF581E00),
    tertiaryContainer: const Color(0xFF753313),
    onTertiaryContainer: const Color(0xFFFFDBCD),
    surface: const Color(0xFF1B110A),
    surfaceContainer: const Color(0xFF281E15),
    surfaceContainerHighest: const Color(0xFF3E3229),
    onSurface: const Color(0xFFF3DFD1),
    onSurfaceVariant: const Color(0xFFDCC2AE),
    outline: const Color(0xFFA48C7A),
    outlineVariant: const Color(0xFF564334),
  );

  /// Returns the [ThemeData] corresponding to [palette].
  static ThemeData byPalette(MagicPaletteName palette) => switch (palette) {
    MagicPaletteName.azureBlue => azureBlue,
    MagicPaletteName.lightTheme => lightTheme,
    MagicPaletteName.darkTheme => darkTheme,
    MagicPaletteName.roseRed => roseRed,
    MagicPaletteName.cyanOrange => cyanOrange,
    MagicPaletteName.orangeRed => orangeRed,
    MagicPaletteName.magentaViolet => magentaViolet,
    MagicPaletteName.emeraldForest => emeraldForest,
    MagicPaletteName.midnightViolet => midnightViolet,
    MagicPaletteName.nordicSlate => nordicSlate,
    MagicPaletteName.amberCopper => amberCopper,
  };

  /// Ordered map of every Material 3 theme keyed by [MagicPaletteName].
  static Map<MagicPaletteName, ThemeData> get allThemes =>
      <MagicPaletteName, ThemeData>{
        for (final palette in MagicPaletteName.values)
          palette: byPalette(palette),
      };

  /// Resolves [intent] into a 4-role [MagicIntentColorSet] using the active
  /// [ThemeData.colorScheme] and [MagicSemanticColors] extension.
  ///
  /// Falls back safely to [MagicSemanticColors.forColorScheme] when a host
  /// application uses a custom [ThemeData] without the extension registered.
  static MagicIntentColorSet resolveIntent(
    BuildContext context,
    ColorIntent intent,
  ) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    final semantic =
        theme.extension<MagicSemanticColors>() ??
        MagicSemanticColors.forColorScheme(scheme);

    return switch (intent) {
      ColorIntent.primary => MagicIntentColorSet(
        main: scheme.primary,
        onMain: scheme.onPrimary,
        container: scheme.primaryContainer,
        onContainer: scheme.onPrimaryContainer,
      ),
      ColorIntent.secondary => MagicIntentColorSet(
        main: scheme.secondary,
        onMain: scheme.onSecondary,
        container: scheme.secondaryContainer,
        onContainer: scheme.onSecondaryContainer,
      ),
      ColorIntent.tertiary => MagicIntentColorSet(
        main: scheme.tertiary,
        onMain: scheme.onTertiary,
        container: scheme.tertiaryContainer,
        onContainer: scheme.onTertiaryContainer,
      ),
      ColorIntent.success => MagicIntentColorSet(
        main: semantic.success,
        onMain: semantic.onSuccess,
        container: semantic.successContainer,
        onContainer: semantic.onSuccessContainer,
      ),
      ColorIntent.warning => MagicIntentColorSet(
        main: semantic.warning,
        onMain: semantic.onWarning,
        container: semantic.warningContainer,
        onContainer: semantic.onWarningContainer,
      ),
      ColorIntent.error => MagicIntentColorSet(
        main: scheme.error,
        onMain: scheme.onError,
        container: scheme.errorContainer,
        onContainer: scheme.onErrorContainer,
      ),
      ColorIntent.neutral => MagicIntentColorSet(
        main: semantic.neutral,
        onMain: semantic.onNeutral,
        container: semantic.neutralContainer,
        onContainer: semantic.onNeutralContainer,
      ),
    };
  }

  /// Returns the standardized [MagicSizeMetrics] for [size].
  static MagicSizeMetrics metricsFor(AtomicSize size) => switch (size) {
    AtomicSize.xs => const MagicSizeMetrics(
      height: 28,
      fontSize: 12,
      iconSize: 16,
      horizontalPadding: 12,
      verticalPadding: 4,
    ),
    AtomicSize.sm => const MagicSizeMetrics(
      height: 32,
      fontSize: 13,
      iconSize: 18,
      horizontalPadding: 14,
      verticalPadding: 6,
    ),
    AtomicSize.md => const MagicSizeMetrics(
      height: 40,
      fontSize: 14,
      iconSize: 18,
      horizontalPadding: 24,
      verticalPadding: 10,
    ),
    AtomicSize.lg => const MagicSizeMetrics(
      height: 48,
      fontSize: 16,
      iconSize: 22,
      horizontalPadding: 28,
      verticalPadding: 12,
    ),
    AtomicSize.xl => const MagicSizeMetrics(
      height: 56,
      fontSize: 18,
      iconSize: 24,
      horizontalPadding: 32,
      verticalPadding: 16,
    ),
  };

  /// Returns the explicit [BorderRadius] override for [shape], or `null` when
  /// [ButtonShape.standard] should defer to the Material 3 component default.
  static BorderRadius? borderRadiusFor(ButtonShape shape) => switch (shape) {
    ButtonShape.standard => null,
    ButtonShape.square => BorderRadius.zero,
    ButtonShape.rounded => const BorderRadius.all(Radius.circular(8)),
    ButtonShape.pill => const BorderRadius.all(Radius.circular(999)),
  };

  /// Themes whose radius is at least this value keep Material's stadium buttons.
  static const double pillRadiusThreshold = 12;

  static ThemeData _buildTheme({
    required MagicPaletteName palette,
    required Color seedColor,
    required Color primary,
    required Color onPrimary,
    required Color primaryContainer,
    required Color onPrimaryContainer,
    required Color secondary,
    required Color onSecondary,
    required Color secondaryContainer,
    required Color onSecondaryContainer,
    required Color tertiary,
    required Color onTertiary,
    required Color tertiaryContainer,
    required Color onTertiaryContainer,
    required Color surface,
    required Color surfaceContainer,
    required Color surfaceContainerHighest,
    required Color onSurface,
    required Color onSurfaceVariant,
    required Color outline,
    required Color outlineVariant,
  }) {
    final brightness = palette.brightness;
    final isDark = brightness == Brightness.dark;
    final baseScheme = ColorScheme.fromSeed(
      seedColor: seedColor,
      brightness: brightness,
    );

    final colorScheme = baseScheme.copyWith(
      primary: primary,
      onPrimary: onPrimary,
      primaryContainer: primaryContainer,
      onPrimaryContainer: onPrimaryContainer,
      secondary: secondary,
      onSecondary: onSecondary,
      secondaryContainer: secondaryContainer,
      onSecondaryContainer: onSecondaryContainer,
      tertiary: tertiary,
      onTertiary: onTertiary,
      tertiaryContainer: tertiaryContainer,
      onTertiaryContainer: onTertiaryContainer,
      surface: surface,
      surfaceContainer: surfaceContainer,
      surfaceContainerHighest: surfaceContainerHighest,
      onSurface: onSurface,
      onSurfaceVariant: onSurfaceVariant,
      outline: outline,
      outlineVariant: outlineVariant,
      error: isDark ? _darkError : _lightError,
      onError: isDark ? _darkOnError : _lightOnError,
      errorContainer: isDark ? _darkErrorContainer : _lightErrorContainer,
      onErrorContainer: isDark ? _darkOnErrorContainer : _lightOnErrorContainer,
    );

    final radius = palette.radius;
    final surfaceShape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(radius),
    );
    // Crisp themes square off buttons; soft themes keep the Material stadium.
    final ButtonStyle? buttonStyle = radius < pillRadiusThreshold
        ? ButtonStyle(
            shape: WidgetStatePropertyAll<OutlinedBorder>(surfaceShape),
          )
        : null;

    final base = ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: colorScheme.surface,
      fontFamily: palette.bodyFontFamily,
      cardTheme: CardThemeData(shape: surfaceShape),
      dialogTheme: DialogThemeData(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radius * 7 / 3),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(style: buttonStyle),
      elevatedButtonTheme: ElevatedButtonThemeData(style: buttonStyle),
      outlinedButtonTheme: OutlinedButtonThemeData(style: buttonStyle),
      textButtonTheme: TextButtonThemeData(style: buttonStyle),
      extensions: <ThemeExtension<dynamic>>[
        MagicSemanticColors.forColorScheme(colorScheme),
      ],
    );

    final display = palette.displayFontFamily;
    final text = base.textTheme;
    return base.copyWith(
      textTheme: text.copyWith(
        displayLarge: text.displayLarge?.copyWith(fontFamily: display),
        displayMedium: text.displayMedium?.copyWith(fontFamily: display),
        displaySmall: text.displaySmall?.copyWith(fontFamily: display),
        headlineLarge: text.headlineLarge?.copyWith(fontFamily: display),
        headlineMedium: text.headlineMedium?.copyWith(fontFamily: display),
        headlineSmall: text.headlineSmall?.copyWith(fontFamily: display),
        titleLarge: text.titleLarge?.copyWith(fontFamily: display),
      ),
    );
  }
}
