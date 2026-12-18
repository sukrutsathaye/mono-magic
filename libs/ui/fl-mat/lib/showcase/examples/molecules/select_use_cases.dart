/// Showcase 3.25 use cases for [MagicSelect].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicSelect].
ShowcaseEntry buildMagicSelectComponent() {
  return ShowcaseEntry(
    name: 'MagicSelect',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Single Select',
        builder: (context) {
          final label = 'Target Framework';
          final placeholder = 'Select a framework';
          final hint = 'Choose a primary UI stack';
          final appearance = formFieldAppearanceKnob(context);
          final size = atomicSizeKnob(context);
          final requiredField = showcaseInitialBool(true);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: SizedBox(
              width: 340,
              child: MagicSelect<String>(
                label: label,
                placeholder: placeholder,
                hint: hint,
                appearance: appearance,
                size: size,
                requiredField: requiredField,
                disabled: disabled,
                value: 'flutter',
                options: const <SelectOption<String>>[
                  SelectOption<String>(
                    value: 'flutter',
                    label: 'Flutter Material 3',
                  ),
                  SelectOption<String>(
                    value: 'angular',
                    label: 'Angular Material 3',
                  ),
                  SelectOption<String>(
                    value: 'react',
                    label: 'React MUI (Planned)',
                    disabled: true,
                  ),
                ],
                onChanged: (_) {},
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Multi-Select with Groups & Summary',
        builder: (context) {
          final appearance = formFieldAppearanceKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: SizedBox(
              width: 340,
              child: MagicSelect<String>(
                label: 'Enabled Palettes',
                appearance: appearance,
                size: size,
                disabled: disabled,
                multiple: true,
                customTriggerSummary: true,
                values: const <String>['azure-blue', 'dark-theme'],
                optionGroups: const <SelectOptionGroup<String>>[
                  SelectOptionGroup<String>(
                    label: 'Light Palettes',
                    options: <SelectOption<String>>[
                      SelectOption<String>(
                        value: 'azure-blue',
                        label: 'Azure Blue',
                      ),
                      SelectOption<String>(
                        value: 'rose-red',
                        label: 'Rose Red',
                      ),
                    ],
                  ),
                  SelectOptionGroup<String>(
                    label: 'Dark Palettes',
                    options: <SelectOption<String>>[
                      SelectOption<String>(
                        value: 'dark-theme',
                        label: 'Green / Orange',
                      ),
                      SelectOption<String>(
                        value: 'cyan-orange',
                        label: 'Cyan Orange',
                      ),
                    ],
                  ),
                ],
                onMultiChanged: (_) {},
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => Center(
          child: SizedBox(
            width: 340,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicSelect<String>(
                  label: 'SM Select',
                  size: AtomicSize.sm,
                  value: 'flutter',
                  options: const <SelectOption<String>>[
                    SelectOption<String>(
                      value: 'flutter',
                      label: 'Flutter Material 3',
                    ),
                  ],
                  onChanged: (_) {},
                ),
                const SizedBox(height: 12),
                MagicSelect<String>(
                  label: 'LG Filled Select',
                  size: AtomicSize.lg,
                  appearance: FormFieldAppearance.filled,
                  value: 'rn',
                  options: const <SelectOption<String>>[
                    SelectOption<String>(
                      value: 'rn',
                      label: 'React Native Paper',
                    ),
                  ],
                  onChanged: (_) {},
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => Center(
          child: SizedBox(
            width: 340,
            child: MagicSelect<String>(
              label: 'Disabled Select',
              disabled: true,
              value: 'flutter',
              options: const <SelectOption<String>>[
                SelectOption<String>(
                  value: 'flutter',
                  label: 'Flutter Material 3',
                ),
              ],
              onChanged: (_) {},
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: SizedBox(
            width: 340,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicSelect<String>(
                  label: 'Empty Options',
                  options: const <SelectOption<String>>[],
                  onChanged: (_) {},
                ),
                const SizedBox(height: 12),
                MagicSelect<String>(
                  label: 'Required Selection',
                  errorText: 'Please select a target framework',
                  options: const <SelectOption<String>>[
                    SelectOption<String>(value: 'flutter', label: 'Flutter'),
                  ],
                  onChanged: (_) {},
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
            SizedBox(
              width: 340,
              child: MagicSelect<String>(
                label: 'Dark Select',
                value: 'flutter',
                options: const <SelectOption<String>>[
                  SelectOption<String>(
                    value: 'flutter',
                    label: 'Flutter Material 3',
                  ),
                  SelectOption<String>(
                    value: 'rn',
                    label: 'React Native Paper',
                  ),
                ],
                onChanged: (_) {},
              ),
            ),
          ),
        ),
      ),
    ],
  );
}
