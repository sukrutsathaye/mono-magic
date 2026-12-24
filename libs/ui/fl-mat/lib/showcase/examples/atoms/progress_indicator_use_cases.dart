/// Showcase 3.25 use cases for [MagicProgressIndicator].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicProgressIndicator].
ShowcaseEntry buildProgressIndicatorComponent() {
  return ShowcaseEntry(
    name: 'MagicProgressIndicator',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final type = ProgressIndicatorType.bar;
          final mode = ProgressIndicatorMode.determinate;
          final value = 64.0;
          final bufferValue = 84.0;
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          final indicator = MagicProgressIndicator(
            type: type,
            mode: mode,
            value: value,
            bufferValue: bufferValue,
            color: disabled ? ColorIntent.neutral : color,
            size: size,
            ariaLabel: 'Task progress',
          );

          return Center(
            child: Opacity(
              opacity: disabled ? 0.38 : 1.0,
              child: SizedBox(
                width: type == ProgressIndicatorType.bar ? 340 : null,
                child: indicator,
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Bar Modes & Spinner Sizes Gallery',
        builder: (context) {
          final size = atomicSizeKnob(context);
          final color = colorIntentKnob(context);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: Opacity(
              opacity: disabled ? 0.38 : 1.0,
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: SizedBox(
                  width: 380,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      const Text('Determinate (65%)'),
                      const SizedBox(height: 6),
                      MagicProgressIndicator(
                        type: ProgressIndicatorType.bar,
                        mode: ProgressIndicatorMode.determinate,
                        value: 65,
                        color: disabled ? ColorIntent.neutral : color,
                        size: size,
                      ),
                      const SizedBox(height: 16),
                      const Text('Indeterminate'),
                      const SizedBox(height: 6),
                      MagicProgressIndicator(
                        type: ProgressIndicatorType.bar,
                        mode: ProgressIndicatorMode.indeterminate,
                        color: disabled
                            ? ColorIntent.neutral
                            : ColorIntent.secondary,
                        size: size,
                      ),
                      const SizedBox(height: 16),
                      const Text('Buffer (45% / 78%)'),
                      const SizedBox(height: 6),
                      MagicProgressIndicator(
                        type: ProgressIndicatorType.bar,
                        mode: ProgressIndicatorMode.buffer,
                        value: 45,
                        bufferValue: 78,
                        color: disabled
                            ? ColorIntent.neutral
                            : ColorIntent.tertiary,
                        size: size,
                      ),
                      const SizedBox(height: 16),
                      const Text('Query'),
                      const SizedBox(height: 6),
                      MagicProgressIndicator(
                        type: ProgressIndicatorType.bar,
                        mode: ProgressIndicatorMode.query,
                        color: disabled
                            ? ColorIntent.neutral
                            : ColorIntent.success,
                        size: size,
                      ),
                      const SizedBox(height: 24),
                      Wrap(
                        spacing: 20,
                        runSpacing: 16,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: <Widget>[
                          for (final sz in AtomicSize.values)
                            Column(
                              mainAxisSize: MainAxisSize.min,
                              children: <Widget>[
                                MagicProgressIndicator(
                                  type: ProgressIndicatorType.spinner,
                                  mode: ProgressIndicatorMode.determinate,
                                  value: 72,
                                  color: disabled ? ColorIntent.neutral : color,
                                  size: sz,
                                ),
                                const SizedBox(height: 8),
                                Text(sz.name),
                              ],
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(
          child: SizedBox(
            width: 360,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicProgressIndicator(color: ColorIntent.primary, value: 80),
                SizedBox(height: 10),
                MagicProgressIndicator(color: ColorIntent.secondary, value: 65),
                SizedBox(height: 10),
                MagicProgressIndicator(color: ColorIntent.tertiary, value: 50),
                SizedBox(height: 10),
                MagicProgressIndicator(color: ColorIntent.success, value: 95),
                SizedBox(height: 10),
                MagicProgressIndicator(color: ColorIntent.warning, value: 40),
                SizedBox(height: 10),
                MagicProgressIndicator(color: ColorIntent.error, value: 25),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(
          child: SizedBox(
            width: 360,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicProgressIndicator(color: ColorIntent.neutral, value: 40),
                SizedBox(height: 16),
                MagicProgressIndicator(
                  type: ProgressIndicatorType.spinner,
                  mode: ProgressIndicatorMode.indeterminate,
                  color: ColorIntent.neutral,
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(
          child: SizedBox(
            width: 360,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicProgressIndicator(value: 0),
                SizedBox(height: 12),
                MagicProgressIndicator(value: 100, color: ColorIntent.success),
                SizedBox(height: 12),
                MagicProgressIndicator(value: 28, color: ColorIntent.error),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(
          child: SizedBox(
            width: 360,
            child: Row(
              children: <Widget>[
                MagicProgressIndicator(
                  type: ProgressIndicatorType.spinner,
                  mode: ProgressIndicatorMode.determinate,
                  value: 68,
                  color: ColorIntent.tertiary,
                  size: AtomicSize.lg,
                ),
                SizedBox(width: 16),
                Expanded(
                  child: MagicProgressIndicator(
                    mode: ProgressIndicatorMode.buffer,
                    value: 68,
                    bufferValue: 90,
                    color: ColorIntent.tertiary,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            const SizedBox(
              width: 360,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  MagicProgressIndicator(value: 70, color: ColorIntent.primary),
                  SizedBox(height: 12),
                  MagicProgressIndicator(
                    mode: ProgressIndicatorMode.buffer,
                    value: 45,
                    bufferValue: 80,
                    color: ColorIntent.tertiary,
                  ),
                  SizedBox(height: 12),
                  MagicProgressIndicator(
                    type: ProgressIndicatorType.spinner,
                    mode: ProgressIndicatorMode.determinate,
                    value: 65,
                    color: ColorIntent.success,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    ],
  );
}
