/// Showcase 3.25 use cases for [MagicRadioButton].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

const List<RadioOption<String>> _deliveryOptions = <RadioOption<String>>[
  RadioOption<String>(value: 'standard', label: 'Standard Shipping'),
  RadioOption<String>(value: 'express', label: 'Express (2-Day)'),
  RadioOption<String>(
    value: 'overnight',
    label: 'Overnight (Unavailable)',
    disabled: true,
  ),
];

/// Builds the [ShowcaseEntry] catalog entry for [MagicRadioButton].
ShowcaseEntry buildRadioButtonComponent() {
  return ShowcaseEntry(
    name: 'MagicRadioButton',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final vertical = showcaseInitialBool(true);
          final labelPosition = RadioLabelPosition.after;
          final requiredField = showcaseInitialBool(false);
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);
          final disabledInteractive = showcaseInitialBool(false);

          String? selected = 'standard';

          return Center(
            child: StatefulBuilder(
              builder: (context, setState) {
                return MagicRadioButton<String>(
                  options: _deliveryOptions,
                  value: selected,
                  vertical: vertical,
                  labelPosition: labelPosition,
                  requiredField: requiredField,
                  color: color,
                  size: size,
                  disabled: disabled,
                  disabledInteractive: disabledInteractive,
                  onChanged: (next) => setState(() => selected = next),
                );
              },
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Horizontal vs Vertical & Colors Gallery',
        builder: (context) {
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          String? horizontalChoice = 'email';
          String? verticalChoice = 'dark';

          return Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: StatefulBuilder(
                builder: (context, setState) {
                  return Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      MagicRadioButton<String>(
                        vertical: false,
                        color: ColorIntent.secondary,
                        size: size,
                        disabled: disabled,
                        value: horizontalChoice,
                        options: const <RadioOption<String>>[
                          RadioOption<String>(value: 'email', label: 'Email'),
                          RadioOption<String>(value: 'sms', label: 'SMS'),
                          RadioOption<String>(value: 'push', label: 'Push'),
                        ],
                        onChanged: (next) =>
                            setState(() => horizontalChoice = next),
                      ),
                      const SizedBox(height: 24),
                      MagicRadioButton<String>(
                        vertical: true,
                        color: ColorIntent.tertiary,
                        size: size,
                        disabled: disabled,
                        labelPosition: RadioLabelPosition.before,
                        value: verticalChoice,
                        options: const <RadioOption<String>>[
                          RadioOption<String>(value: 'light', label: 'Light'),
                          RadioOption<String>(value: 'dark', label: 'Dark'),
                          RadioOption<String>(value: 'system', label: 'System'),
                        ],
                        onChanged: (next) =>
                            setState(() => verticalChoice = next),
                      ),
                    ],
                  );
                },
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                for (final intent in <ColorIntent>[
                  ColorIntent.primary,
                  ColorIntent.secondary,
                  ColorIntent.tertiary,
                  ColorIntent.success,
                  ColorIntent.error,
                ]) ...<Widget>[
                  MagicRadioButton<String>(
                    color: intent,
                    value: 'a',
                    options: <RadioOption<String>>[
                      RadioOption<String>(value: 'a', label: intent.name),
                    ],
                    onChanged: (_) {},
                  ),
                  const SizedBox(height: 8),
                ],
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => Center(
          child: MagicRadioButton<String>(
            disabled: true,
            value: 'a',
            options: const <RadioOption<String>>[
              RadioOption<String>(value: 'a', label: 'Locked Selected'),
              RadioOption<String>(value: 'b', label: 'Locked Unselected'),
            ],
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: MagicRadioButton<String>(
            vertical: true,
            color: ColorIntent.error,
            value: null,
            options: const <RadioOption<String>>[
              RadioOption<String>(
                value: 'accept',
                label: 'Acknowledge mandatory compliance policy',
              ),
              RadioOption<String>(value: 'decline', label: 'Decline'),
            ],
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => Center(
          child: MagicRadioButton<String>(
            labelPosition: RadioLabelPosition.before,
            color: ColorIntent.tertiary,
            value: 'pro',
            options: const <RadioOption<String>>[
              RadioOption<String>(value: 'starter', label: 'Starter (\$0)'),
              RadioOption<String>(value: 'pro', label: 'Pro (\$29)'),
            ],
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            MagicRadioButton<String>(
              value: 'monthly',
              options: const <RadioOption<String>>[
                RadioOption<String>(value: 'monthly', label: 'Monthly'),
                RadioOption<String>(value: 'annual', label: 'Annual'),
              ],
              onChanged: (_) {},
            ),
          ),
        ),
      ),
    ],
  );
}
