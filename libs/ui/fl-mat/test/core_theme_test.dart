import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('MagicTheme palettes and tokens', () {
    test('exposes all 11 Material 3 themes with metadata and exact colors', () {
      final all = MagicTheme.allThemes;
      expect(all.length, 11);
      expect(MagicPaletteName.values.length, 11);

      expect(MagicPaletteName.azureBlue.id, 'azure-blue');
      expect(MagicPaletteName.azureBlue.displayName, 'Azure (Light)');
      expect(MagicPaletteName.azureBlue.brightness, Brightness.light);

      expect(MagicPaletteName.lightTheme.id, 'light-theme');
      expect(MagicPaletteName.lightTheme.displayName, 'Iris (Light)');
      expect(MagicPaletteName.lightTheme.brightness, Brightness.light);

      expect(MagicPaletteName.darkTheme.id, 'dark-theme');
      expect(MagicPaletteName.darkTheme.displayName, 'Terminal (Dark)');
      expect(MagicPaletteName.darkTheme.brightness, Brightness.dark);

      expect(MagicPaletteName.roseRed.id, 'rose-red');
      expect(MagicPaletteName.roseRed.displayName, 'Rosewood (Light)');
      expect(MagicPaletteName.roseRed.brightness, Brightness.light);

      expect(MagicPaletteName.cyanOrange.id, 'cyan-orange');
      expect(MagicPaletteName.cyanOrange.displayName, 'Deep Sea (Dark)');
      expect(MagicPaletteName.cyanOrange.brightness, Brightness.dark);

      expect(MagicPaletteName.orangeRed.id, 'orange-red');
      expect(MagicPaletteName.orangeRed.displayName, 'Terracotta (Light)');
      expect(MagicPaletteName.orangeRed.brightness, Brightness.light);

      expect(MagicPaletteName.magentaViolet.id, 'magenta-violet');
      expect(MagicPaletteName.magentaViolet.displayName, 'Nebula (Dark)');
      expect(MagicPaletteName.magentaViolet.brightness, Brightness.dark);

      expect(MagicPaletteName.emeraldForest.id, 'emerald-forest');
      expect(
        MagicPaletteName.emeraldForest.displayName,
        'Emerald Forest (Light)',
      );
      expect(MagicPaletteName.emeraldForest.brightness, Brightness.light);

      expect(MagicPaletteName.midnightViolet.id, 'midnight-violet');
      expect(
        MagicPaletteName.midnightViolet.displayName,
        'Midnight Violet (Dark)',
      );
      expect(MagicPaletteName.midnightViolet.brightness, Brightness.dark);

      expect(MagicPaletteName.nordicSlate.id, 'nordic-slate');
      expect(MagicPaletteName.nordicSlate.displayName, 'Nordic Slate (Light)');
      expect(MagicPaletteName.nordicSlate.brightness, Brightness.light);

      expect(MagicPaletteName.amberCopper.id, 'amber-copper');
      expect(MagicPaletteName.amberCopper.displayName, 'Amber Copper (Dark)');
      expect(MagicPaletteName.amberCopper.brightness, Brightness.dark);

      // Verify exact key tokens for every theme.
      final azureBlue = MagicTheme.byPalette(MagicPaletteName.azureBlue);
      expect(azureBlue.colorScheme.primary, const Color(0xFF055AC2));
      expect(azureBlue.colorScheme.onPrimary, const Color(0xFFFFFFFF));
      expect(azureBlue.colorScheme.primaryContainer, const Color(0xFFD8E2FF));
      expect(azureBlue.colorScheme.onPrimaryContainer, const Color(0xFF004395));
      expect(azureBlue.colorScheme.secondary, const Color(0xFF575E71));
      expect(azureBlue.colorScheme.onSecondary, const Color(0xFFFFFFFF));
      expect(azureBlue.colorScheme.secondaryContainer, const Color(0xFFDBE2F9));
      expect(
        azureBlue.colorScheme.onSecondaryContainer,
        const Color(0xFF3F4759),
      );
      expect(azureBlue.colorScheme.tertiary, const Color(0xFF8B5000));
      expect(azureBlue.colorScheme.onTertiary, const Color(0xFFFFFFFF));
      expect(azureBlue.colorScheme.tertiaryContainer, const Color(0xFFFFDCBE));
      expect(
        azureBlue.colorScheme.onTertiaryContainer,
        const Color(0xFF6A3C00),
      );
      expect(azureBlue.colorScheme.surface, const Color(0xFFFAF9FE));
      expect(azureBlue.colorScheme.surfaceContainer, const Color(0xFFEEEDF3));
      expect(
        azureBlue.colorScheme.surfaceContainerHighest,
        const Color(0xFFE3E2E7),
      );
      expect(azureBlue.colorScheme.onSurface, const Color(0xFF1A1B1F));
      expect(azureBlue.colorScheme.onSurfaceVariant, const Color(0xFF434750));
      expect(azureBlue.colorScheme.outline, const Color(0xFF747781));
      expect(azureBlue.colorScheme.outlineVariant, const Color(0xFFC4C6D1));
      expect(azureBlue.colorScheme.error, const Color(0xFFBA1A1A));
      expect(azureBlue.colorScheme.onError, const Color(0xFFFFFFFF));
      expect(azureBlue.colorScheme.errorContainer, const Color(0xFFFFDAD6));
      expect(azureBlue.colorScheme.onErrorContainer, const Color(0xFF410002));

      final lightTheme = MagicTheme.byPalette(MagicPaletteName.lightTheme);
      expect(lightTheme.colorScheme.primary, const Color(0xFF693ED5));
      expect(lightTheme.colorScheme.primaryContainer, const Color(0xFFE8DDFF));
      expect(lightTheme.colorScheme.tertiary, const Color(0xFFA43C25));
      expect(lightTheme.colorScheme.surface, const Color(0xFFFDF7FF));
      expect(lightTheme.colorScheme.error, const Color(0xFFBA1A1A));
      expect(lightTheme.colorScheme.onError, const Color(0xFFFFFFFF));
      expect(lightTheme.colorScheme.errorContainer, const Color(0xFFFFDAD6));
      expect(lightTheme.colorScheme.onErrorContainer, const Color(0xFF410002));

      final darkTheme = MagicTheme.byPalette(MagicPaletteName.darkTheme);
      expect(darkTheme.colorScheme.primary, const Color(0xFF57DF8D));
      expect(darkTheme.colorScheme.primaryContainer, const Color(0xFF00522B));
      expect(darkTheme.colorScheme.tertiary, const Color(0xFFF7BD4F));
      expect(darkTheme.colorScheme.surface, const Color(0xFF101411));
      expect(darkTheme.colorScheme.error, const Color(0xFFFFB4AB));
      expect(darkTheme.colorScheme.onError, const Color(0xFF690005));
      expect(darkTheme.colorScheme.errorContainer, const Color(0xFF93000A));
      expect(darkTheme.colorScheme.onErrorContainer, const Color(0xFFFFDAD6));

      final roseRed = MagicTheme.byPalette(MagicPaletteName.roseRed);
      expect(roseRed.colorScheme.primary, const Color(0xFFB5185E));
      expect(roseRed.colorScheme.primaryContainer, const Color(0xFFFFD9E1));
      expect(roseRed.colorScheme.tertiary, const Color(0xFFA33C2B));
      expect(roseRed.colorScheme.surface, const Color(0xFFFFF8F8));
      expect(roseRed.colorScheme.error, const Color(0xFFBA1A1A));
      expect(roseRed.colorScheme.onError, const Color(0xFFFFFFFF));
      expect(roseRed.colorScheme.errorContainer, const Color(0xFFFFDAD6));
      expect(roseRed.colorScheme.onErrorContainer, const Color(0xFF410002));

      final cyanOrange = MagicTheme.byPalette(MagicPaletteName.cyanOrange);
      expect(cyanOrange.colorScheme.primary, const Color(0xFF49D7F4));
      expect(cyanOrange.colorScheme.primaryContainer, const Color(0xFF004E5B));
      expect(cyanOrange.colorScheme.tertiary, const Color(0xFFFFB786));
      expect(cyanOrange.colorScheme.surface, const Color(0xFF0F1416));
      expect(cyanOrange.colorScheme.error, const Color(0xFFFFB4AB));
      expect(cyanOrange.colorScheme.onError, const Color(0xFF690005));
      expect(cyanOrange.colorScheme.errorContainer, const Color(0xFF93000A));
      expect(cyanOrange.colorScheme.onErrorContainer, const Color(0xFFFFDAD6));

      final orangeRed = MagicTheme.byPalette(MagicPaletteName.orangeRed);
      expect(orangeRed.colorScheme.primary, const Color(0xFF9A460D));
      expect(orangeRed.colorScheme.primaryContainer, const Color(0xFFFFDBCA));
      expect(orangeRed.colorScheme.tertiary, const Color(0xFFAE2F32));
      expect(orangeRed.colorScheme.surface, const Color(0xFFFFF8F6));
      expect(orangeRed.colorScheme.error, const Color(0xFFBA1A1A));
      expect(orangeRed.colorScheme.onError, const Color(0xFFFFFFFF));
      expect(orangeRed.colorScheme.errorContainer, const Color(0xFFFFDAD6));
      expect(orangeRed.colorScheme.onErrorContainer, const Color(0xFF410002));

      final magentaViolet = MagicTheme.byPalette(
        MagicPaletteName.magentaViolet,
      );
      expect(magentaViolet.colorScheme.primary, const Color(0xFFFFACE9));
      expect(
        magentaViolet.colorScheme.primaryContainer,
        const Color(0xFF840077),
      );
      expect(magentaViolet.colorScheme.tertiary, const Color(0xFFCEBDFF));
      expect(magentaViolet.colorScheme.surface, const Color(0xFF181216));
      expect(magentaViolet.colorScheme.error, const Color(0xFFFFB4AB));
      expect(magentaViolet.colorScheme.onError, const Color(0xFF690005));
      expect(magentaViolet.colorScheme.errorContainer, const Color(0xFF93000A));
      expect(
        magentaViolet.colorScheme.onErrorContainer,
        const Color(0xFFFFDAD6),
      );

      final emeraldForest = MagicTheme.byPalette(
        MagicPaletteName.emeraldForest,
      );
      expect(emeraldForest.colorScheme.primary, const Color(0xFF136C48));
      expect(
        emeraldForest.colorScheme.primaryContainer,
        const Color(0xFFA2F4C7),
      );
      expect(emeraldForest.colorScheme.tertiary, const Color(0xFF835424));
      expect(emeraldForest.colorScheme.surface, const Color(0xFFFFF8EF));
      expect(emeraldForest.colorScheme.error, const Color(0xFFBA1A1A));
      expect(emeraldForest.colorScheme.onError, const Color(0xFFFFFFFF));
      expect(emeraldForest.colorScheme.errorContainer, const Color(0xFFFFDAD6));
      expect(
        emeraldForest.colorScheme.onErrorContainer,
        const Color(0xFF410002),
      );

      final midnightViolet = MagicTheme.byPalette(
        MagicPaletteName.midnightViolet,
      );
      expect(midnightViolet.colorScheme.primary, const Color(0xFFD0BCFF));
      expect(
        midnightViolet.colorScheme.primaryContainer,
        const Color(0xFF5516BE),
      );
      expect(midnightViolet.colorScheme.tertiary, const Color(0xFF3CDDC7));
      expect(midnightViolet.colorScheme.surface, const Color(0xFF131316));
      expect(midnightViolet.colorScheme.error, const Color(0xFFFFB4AB));
      expect(midnightViolet.colorScheme.onError, const Color(0xFF690005));
      expect(
        midnightViolet.colorScheme.errorContainer,
        const Color(0xFF93000A),
      );
      expect(
        midnightViolet.colorScheme.onErrorContainer,
        const Color(0xFFFFDAD6),
      );

      final nordicSlate = MagicTheme.byPalette(MagicPaletteName.nordicSlate);
      expect(nordicSlate.colorScheme.primary, const Color(0xFF4B6078));
      expect(nordicSlate.colorScheme.primaryContainer, const Color(0xFFD0E4FF));
      expect(nordicSlate.colorScheme.tertiary, const Color(0xFF00658E));
      expect(nordicSlate.colorScheme.surface, const Color(0xFFFAF9FB));
      expect(nordicSlate.colorScheme.error, const Color(0xFFBA1A1A));
      expect(nordicSlate.colorScheme.onError, const Color(0xFFFFFFFF));
      expect(nordicSlate.colorScheme.errorContainer, const Color(0xFFFFDAD6));
      expect(nordicSlate.colorScheme.onErrorContainer, const Color(0xFF410002));

      final amberCopper = MagicTheme.byPalette(MagicPaletteName.amberCopper);
      expect(amberCopper.colorScheme.primary, const Color(0xFFFFB94C));
      expect(amberCopper.colorScheme.primaryContainer, const Color(0xFF624000));
      expect(amberCopper.colorScheme.tertiary, const Color(0xFFFFB596));
      expect(amberCopper.colorScheme.surface, const Color(0xFF1B110A));
      expect(amberCopper.colorScheme.error, const Color(0xFFFFB4AB));
      expect(amberCopper.colorScheme.onError, const Color(0xFF690005));
      expect(amberCopper.colorScheme.errorContainer, const Color(0xFF93000A));
      expect(amberCopper.colorScheme.onErrorContainer, const Color(0xFFFFDAD6));

      for (final entry in all.entries) {
        expect(entry.value.colorScheme.brightness, entry.key.brightness);
        expect(entry.value.extension<MagicSemanticColors>(), isNotNull);
      }
    });

    test('every theme owns its typefaces, icon style, and corner radius', () {
      for (final palette in MagicPaletteName.values) {
        final theme = MagicTheme.byPalette(palette);
        expect(palette.description, isNotEmpty);
        expect(theme.textTheme.bodyMedium?.fontFamily, palette.bodyFontFamily);
        expect(
          theme.textTheme.headlineLarge?.fontFamily,
          palette.displayFontFamily,
        );
        expect(
          theme.cardTheme.shape,
          RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(palette.radius),
          ),
        );
        // Crisp themes square off buttons; soft themes keep the stadium.
        expect(
          theme.filledButtonTheme.style == null,
          palette.radius >= MagicTheme.pillRadiusThreshold,
        );
      }

      expect(MagicPaletteName.darkTheme.iconStyle, MagicIconStyle.sharp);
      expect(MagicPaletteName.darkTheme.radius, 4);
      expect(MagicPaletteName.darkTheme.displayFontFamily, 'Space Grotesk');
      expect(MagicPaletteName.roseRed.iconStyle, MagicIconStyle.outlined);
      expect(MagicPaletteName.roseRed.displayFontFamily, 'Fraunces');
      expect(MagicPaletteName.nordicSlate.radius, 6);
    });

    test('MagicSemanticColors supports copyWith, lerp, and value equality', () {
      const light = MagicSemanticColors.light;
      const dark = MagicSemanticColors.dark;

      expect(light.success, const Color(0xFF1B6E3A));
      expect(light.onSuccess, const Color(0xFFFFFFFF));
      expect(light.successContainer, const Color(0xFFA0F5B4));
      expect(light.onSuccessContainer, const Color(0xFF00210C));
      expect(light.warning, const Color(0xFF8A5100));
      expect(light.warningContainer, const Color(0xFFFFDCBD));

      expect(dark.success, const Color(0xFF7FDC99));
      expect(dark.onSuccess, const Color(0xFF00391A));
      expect(dark.successContainer, const Color(0xFF00522A));
      expect(dark.warning, const Color(0xFFFFB870));
      expect(dark.warningContainer, const Color(0xFF693C00));

      final copied = light.copyWith(success: const Color(0xFF00AA00));
      expect(copied.success, const Color(0xFF00AA00));
      expect(copied.warning, light.warning);
      expect(copied == light, isFalse);

      final unchanged = light.copyWith();
      expect(unchanged, equals(light));
      expect(unchanged.hashCode, equals(light.hashCode));

      expect(light.lerp(null, 0.5), equals(light));
      expect(light.lerp(dark, 0.0), equals(light));
      expect(light.lerp(dark, 1.0), equals(dark));

      final mid = light.lerp(dark, 0.5);
      expect(mid.success, Color.lerp(light.success, dark.success, 0.5));
      expect(mid.warning, Color.lerp(light.warning, dark.warning, 0.5));
      expect(mid.neutral, Color.lerp(light.neutral, dark.neutral, 0.5));
    });

    testWidgets(
      'resolveIntent resolves all 7 intents with extension attached',
      (tester) async {
        final resolvedLight = <ColorIntent, MagicIntentColorSet>{};

        await tester.pumpWidget(
          MaterialApp(
            theme: MagicTheme.azureBlue,
            home: Builder(
              builder: (context) {
                for (final intent in ColorIntent.values) {
                  resolvedLight[intent] = MagicTheme.resolveIntent(
                    context,
                    intent,
                  );
                }
                return const SizedBox.shrink();
              },
            ),
          ),
        );

        expect(
          resolvedLight[ColorIntent.primary]?.main,
          const Color(0xFF055AC2),
        );
        expect(
          resolvedLight[ColorIntent.secondary]?.main,
          const Color(0xFF575E71),
        );
        expect(
          resolvedLight[ColorIntent.tertiary]?.main,
          const Color(0xFF8B5000),
        );
        expect(
          resolvedLight[ColorIntent.success]?.main,
          const Color(0xFF1B6E3A),
        );
        expect(
          resolvedLight[ColorIntent.warning]?.main,
          const Color(0xFF8A5100),
        );
        expect(resolvedLight[ColorIntent.error]?.main, const Color(0xFFBA1A1A));
        expect(
          resolvedLight[ColorIntent.neutral]?.container,
          const Color(0xFFE3E2E7),
        );

        // Value equality on MagicIntentColorSet.
        final primarySet = resolvedLight[ColorIntent.primary]!;
        expect(
          primarySet,
          equals(
            MagicIntentColorSet(
              main: primarySet.main,
              onMain: primarySet.onMain,
              container: primarySet.container,
              onContainer: primarySet.onContainer,
            ),
          ),
        );
        expect(
          primarySet.hashCode,
          equals(
            MagicIntentColorSet(
              main: primarySet.main,
              onMain: primarySet.onMain,
              container: primarySet.container,
              onContainer: primarySet.onContainer,
            ).hashCode,
          ),
        );
      },
    );

    testWidgets(
      'resolveIntent safely falls back when ThemeData omits MagicSemanticColors',
      (tester) async {
        late MagicIntentColorSet darkSuccess;
        late MagicIntentColorSet darkWarning;
        late MagicIntentColorSet darkNeutral;

        await tester.pumpWidget(
          MaterialApp(
            theme: ThemeData.dark(useMaterial3: true),
            home: Builder(
              builder: (context) {
                darkSuccess = MagicTheme.resolveIntent(
                  context,
                  ColorIntent.success,
                );
                darkWarning = MagicTheme.resolveIntent(
                  context,
                  ColorIntent.warning,
                );
                darkNeutral = MagicTheme.resolveIntent(
                  context,
                  ColorIntent.neutral,
                );
                return const SizedBox.shrink();
              },
            ),
          ),
        );

        expect(darkSuccess.main, const Color(0xFF7FDC99));
        expect(darkWarning.main, const Color(0xFFFFB870));
        expect(darkNeutral.onContainer, isNotNull);
      },
    );

    test('metricsFor returns exact metrics for all 5 AtomicSize values', () {
      expect(
        MagicTheme.metricsFor(AtomicSize.xs),
        const MagicSizeMetrics(
          height: 28,
          fontSize: 12,
          iconSize: 16,
          horizontalPadding: 12,
          verticalPadding: 4,
        ),
      );
      expect(
        MagicTheme.metricsFor(AtomicSize.sm),
        const MagicSizeMetrics(
          height: 32,
          fontSize: 13,
          iconSize: 18,
          horizontalPadding: 14,
          verticalPadding: 6,
        ),
      );
      expect(
        MagicTheme.metricsFor(AtomicSize.md),
        const MagicSizeMetrics(
          height: 40,
          fontSize: 14,
          iconSize: 18,
          horizontalPadding: 24,
          verticalPadding: 10,
        ),
      );
      expect(
        MagicTheme.metricsFor(AtomicSize.lg),
        const MagicSizeMetrics(
          height: 48,
          fontSize: 16,
          iconSize: 22,
          horizontalPadding: 28,
          verticalPadding: 12,
        ),
      );
      expect(
        MagicTheme.metricsFor(AtomicSize.xl),
        const MagicSizeMetrics(
          height: 56,
          fontSize: 18,
          iconSize: 24,
          horizontalPadding: 32,
          verticalPadding: 16,
        ),
      );
      expect(
        MagicTheme.metricsFor(AtomicSize.md).hashCode,
        const MagicSizeMetrics(
          height: 40,
          fontSize: 14,
          iconSize: 18,
          horizontalPadding: 24,
          verticalPadding: 10,
        ).hashCode,
      );
    });

    test(
      'borderRadiusFor returns expected radius for all ButtonShape values',
      () {
        expect(MagicTheme.borderRadiusFor(ButtonShape.standard), isNull);
        expect(
          MagicTheme.borderRadiusFor(ButtonShape.square),
          BorderRadius.zero,
        );
        expect(
          MagicTheme.borderRadiusFor(ButtonShape.rounded),
          const BorderRadius.all(Radius.circular(8)),
        );
        expect(
          MagicTheme.borderRadiusFor(ButtonShape.pill),
          const BorderRadius.all(Radius.circular(999)),
        );
      },
    );
  });

  group('MagicIcon', () {
    test('resolveMagicIconData maps >= 70 names and normalizes input', () {
      expect(magicIconMap.length, greaterThanOrEqualTo(70));
      expect(
        resolveMagicIconData(icon: Icons.home, iconName: 'search'),
        Icons.home,
      );
      expect(resolveMagicIconData(iconName: 'search'), Icons.search);
      expect(resolveMagicIconData(iconName: 'more-vert'), Icons.more_vert);
      expect(
        resolveMagicIconData(iconName: '  Check Circle  '),
        Icons.check_circle,
      );
      expect(resolveMagicIconData(iconName: ''), isNull);
      expect(resolveMagicIconData(iconName: 'does_not_exist_xyz'), isNull);
      expect(resolveMagicIconData(), isNull);
    });

    testWidgets(
      'renders IconData, iconName, customIcon, fallbackIcon, or empty',
      (tester) async {
        await tester.pumpWidget(
          const MaterialApp(
            home: Scaffold(
              body: Column(
                children: [
                  MagicIcon(icon: Icons.star, size: 20, color: Colors.amber),
                  MagicIcon(iconName: 'arrow-forward', semanticLabel: 'Next'),
                  MagicIcon(
                    iconName: 'unknown_icon',
                    fallbackIcon: Icons.help_outline,
                  ),
                  MagicIcon(
                    key: ValueKey<String>('empty-icon'),
                    iconName: 'unknown_icon',
                  ),
                  MagicIcon(
                    customIcon: Icon(Icons.bolt),
                    size: 28,
                    semanticLabel: 'Custom Bolt',
                  ),
                ],
              ),
            ),
          ),
        );

        expect(find.byIcon(Icons.star), findsOneWidget);
        expect(find.byIcon(Icons.arrow_forward), findsOneWidget);
        expect(find.byIcon(Icons.help_outline), findsOneWidget);
        expect(find.byIcon(Icons.bolt), findsOneWidget);
        expect(
          find.descendant(
            of: find.byKey(const ValueKey<String>('empty-icon')),
            matching: find.byType(SizedBox),
          ),
          findsOneWidget,
        );
        expect(
          find.descendant(
            of: find.byKey(const ValueKey<String>('empty-icon')),
            matching: find.byType(Icon),
          ),
          findsNothing,
        );
      },
    );
  });

  group('MagicFormFieldScope', () {
    testWidgets('maybeOf returns null outside scope and scope inside tree', (
      tester,
    ) async {
      MagicFormFieldScope? outside;
      MagicFormFieldScope? inside;

      await tester.pumpWidget(
        MaterialApp(
          home: Column(
            children: [
              Builder(
                builder: (context) {
                  outside = MagicFormFieldScope.maybeOf(context);
                  return const SizedBox.shrink();
                },
              ),
              MagicFormFieldScope(
                label: 'Email',
                hint: 'Enter your work email',
                errorText: 'Invalid email',
                appearance: FormFieldAppearance.filled,
                size: AtomicSize.sm,
                floatLabel: FormFieldFloatLabel.always,
                subscriptSizing: FormFieldSubscriptSizing.dynamic,
                requiredField: true,
                prefix: const Icon(Icons.email),
                suffix: const Icon(Icons.clear),
                child: Builder(
                  builder: (context) {
                    inside = MagicFormFieldScope.maybeOf(context);
                    return const SizedBox.shrink();
                  },
                ),
              ),
            ],
          ),
        ),
      );

      expect(outside, isNull);
      expect(inside, isNotNull);
      expect(inside!.hasError, isTrue);

      final decoration = inside!.buildDecoration(placeholder: 'ada@acme.com');
      expect(decoration.labelText, 'Email *');
      expect(decoration.hintText, 'ada@acme.com');
      expect(decoration.helperText, isNull);
      expect(decoration.errorText, 'Invalid email');
      expect(decoration.filled, isTrue);
      expect(decoration.isDense, isTrue);
      expect(decoration.floatingLabelBehavior, FloatingLabelBehavior.always);
      expect(decoration.border, isA<UnderlineInputBorder>());
      expect(decoration.helperMaxLines, 3);
      expect(decoration.errorMaxLines, 3);
      expect(decoration.prefixIcon, isNotNull);
      expect(decoration.suffixIcon, isNotNull);
    });

    test(
      'buildDecoration handles outlined, hideRequiredMarker, and overrides',
      () {
        const scope = MagicFormFieldScope(
          label: 'Username',
          hint: '3-20 characters',
          hideRequiredMarker: true,
          requiredField: true,
          child: SizedBox.shrink(),
        );

        expect(scope.hasError, isFalse);

        final decoration = scope.buildDecoration(
          disabledOverride: true,
          suffixOverride: const Icon(Icons.check),
        );
        expect(decoration.labelText, 'Username');
        expect(decoration.helperText, '3-20 characters');
        expect(decoration.errorText, isNull);
        expect(decoration.filled, isFalse);
        expect(decoration.isDense, isFalse);
        expect(decoration.enabled, isFalse);
        expect(decoration.border, isA<OutlineInputBorder>());
        expect(decoration.helperMaxLines, 1);
        expect(decoration.suffixIcon, isA<Icon>());

        const sameScope = MagicFormFieldScope(
          label: 'Username',
          hint: '3-20 characters',
          hideRequiredMarker: true,
          requiredField: true,
          child: SizedBox.shrink(),
        );
        const changedScope = MagicFormFieldScope(
          label: 'Handle',
          hint: '3-20 characters',
          hideRequiredMarker: true,
          requiredField: true,
          child: SizedBox.shrink(),
        );
        expect(scope.updateShouldNotify(sameScope), isFalse);
        expect(scope.updateShouldNotify(changedScope), isTrue);
      },
    );
  });

  group('Atomic interface contracts', () {
    test('copyWith and constructors work across all 16-component models', () {
      const task = CheckBoxTask(
        id: 't1',
        name: 'Parent',
        subtasks: [CheckBoxTask(id: 't1-1', name: 'Child')],
      );
      final updatedTask = task.copyWith(checked: true);
      expect(updatedTask.id, 't1');
      expect(updatedTask.name, 'Parent');
      expect(updatedTask.checked, isTrue);
      expect(updatedTask.subtasks.length, 1);

      const chip = ChipItem(
        id: 'c1',
        label: 'Flutter',
        leadingIconName: 'bolt',
      );
      final selectedChip = chip.copyWith(selected: true, removable: true);
      expect(selectedChip.label, 'Flutter');
      expect(selectedChip.selected, isTrue);
      expect(selectedChip.removable, isTrue);

      const btnProps = MagicButtonProps(
        label: 'Save',
        kind: ButtonKind.extendedFab,
        shape: ButtonShape.pill,
        loadingLabel: 'Saving...',
      );
      expect(btnProps.kind, ButtonKind.extendedFab);
      expect(btnProps.shape, ButtonShape.pill);

      const inputControl = MagicTextInputControlProps(
        type: TextInputTypeKind.email,
        name: 'email',
        placeholder: 'you@example.com',
        requiredField: true,
        maxLength: 100,
      );
      expect(inputControl.type, TextInputTypeKind.email);
      expect(inputControl.requiredField, isTrue);

      const toggleOpt = ButtonToggleOption<String>(
        value: 'bold',
        label: 'Bold',
        iconName: 'format_bold',
      );
      expect(toggleOpt.value, 'bold');

      const radioOpt = RadioOption<int>(value: 1, label: 'One');
      expect(radioOpt.value, 1);

      const cardAction = CardActionItem(label: 'Open', iconName: 'open_in_new');
      expect(cardAction.label, 'Open');

      const menuItem = MenuItemData(
        label: 'File',
        children: [MenuItemData(label: 'New')],
      );
      expect(menuItem.children.single.label, 'New');

      const selectGroup = SelectOptionGroup<String>(
        label: 'Fruits',
        options: [SelectOption<String>(value: 'apple', label: 'Apple')],
      );
      expect(selectGroup.options.single.value, 'apple');
    });
  });
}
