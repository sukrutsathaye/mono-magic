/// Showcase 3.25 use cases for [MagicButtonToggle].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

const List<ButtonToggleOption<String>> _alignmentOptions =
    <ButtonToggleOption<String>>[
      ButtonToggleOption<String>(
        value: 'left',
        label: 'Left',
        iconName: 'format_align_left',
      ),
      ButtonToggleOption<String>(
        value: 'center',
        label: 'Center',
        iconName: 'format_align_center',
      ),
      ButtonToggleOption<String>(
        value: 'right',
        label: 'Right',
        iconName: 'format_align_right',
      ),
    ];

/// Builds the [ShowcaseEntry] catalog entry for [MagicButtonToggle].
ShowcaseEntry buildButtonToggleComponent() {
  return ShowcaseEntry(
    name: 'MagicButtonToggle',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final selectionMode = ButtonToggleSelectionMode.single;
          final appearance = ButtonToggleAppearance.standard;
          final vertical = showcaseInitialBool(false);
          final hideSelectionIndicator = showcaseInitialBool(false);
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          String? singleValue = 'left';
          Set<String> multiValues = <String>{'left', 'center'};

          return Center(
            child: StatefulBuilder(
              builder: (context, setState) {
                return MagicButtonToggle<String>(
                  options: _alignmentOptions,
                  value: singleValue,
                  selectedValues: multiValues,
                  selectionMode: selectionMode,
                  appearance: appearance,
                  vertical: vertical,
                  hideSelectionIndicator: hideSelectionIndicator,
                  color: color,
                  size: size,
                  disabled: disabled,
                  onChanged: (next) => setState(() => singleValue = next),
                  onMultiChanged: (next) => setState(() => multiValues = next),
                );
              },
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
              children: <Widget>[
                for (final sz in <AtomicSize>[
                  AtomicSize.sm,
                  AtomicSize.md,
                  AtomicSize.lg,
                ]) ...<Widget>[
                  MagicButtonToggle<String>(
                    options: _alignmentOptions,
                    value: 'left',
                    size: sz,
                    color: ColorIntent.primary,
                    onChanged: (_) {},
                  ),
                  const SizedBox(height: 12),
                ],
                MagicButtonToggle<String>(
                  options: _alignmentOptions,
                  value: 'center',
                  color: ColorIntent.tertiary,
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
          child: MagicButtonToggle<String>(
            options: _alignmentOptions,
            value: 'left',
            disabled: true,
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: MagicButtonToggle<String>(
            options: const <ButtonToggleOption<String>>[
              ButtonToggleOption<String>(value: 'low', label: 'Low Priority'),
              ButtonToggleOption<String>(
                value: 'critical',
                label: 'Critical Outage Escalation',
              ),
            ],
            value: 'critical',
            color: ColorIntent.error,
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => Center(
          child: MagicButtonToggle<String>(
            options: _alignmentOptions,
            value: 'right',
            appearance: ButtonToggleAppearance.legacy,
            color: ColorIntent.secondary,
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            MagicButtonToggle<String>(
              options: _alignmentOptions,
              value: 'center',
              color: ColorIntent.primary,
              onChanged: (_) {},
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Single vs Multiple & Vertical Gallery',
        builder: (context) {
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final hideSelectionIndicator = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

          String? viewMode = 'grid';
          Set<String> formatting = <String>{'bold'};

          return Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: StatefulBuilder(
                builder: (context, setState) {
                  return Column(
                    mainAxisSize: MainAxisSize.min,
                    children: <Widget>[
                      MagicButtonToggle<String>(
                        options: const <ButtonToggleOption<String>>[
                          ButtonToggleOption<String>(
                            value: 'list',
                            label: 'List',
                            iconName: 'view_list',
                          ),
                          ButtonToggleOption<String>(
                            value: 'grid',
                            label: 'Grid',
                            iconName: 'grid_view',
                          ),
                        ],
                        value: viewMode,
                        color: color,
                        size: size,
                        hideSelectionIndicator: hideSelectionIndicator,
                        disabled: disabled,
                        onChanged: (next) => setState(() => viewMode = next),
                      ),
                      const SizedBox(height: 20),
                      MagicButtonToggle<String>(
                        options: const <ButtonToggleOption<String>>[
                          ButtonToggleOption<String>(
                            value: 'bold',
                            label: 'Bold',
                            iconName: 'format_bold',
                          ),
                          ButtonToggleOption<String>(
                            value: 'italic',
                            label: 'Italic',
                            iconName: 'format_italic',
                          ),
                          ButtonToggleOption<String>(
                            value: 'underline',
                            label: 'Underline',
                            iconName: 'format_underlined',
                          ),
                        ],
                        selectionMode: ButtonToggleSelectionMode.multiple,
                        selectedValues: formatting,
                        color: ColorIntent.secondary,
                        size: size,
                        hideSelectionIndicator: hideSelectionIndicator,
                        disabled: disabled,
                        onMultiChanged: (next) =>
                            setState(() => formatting = next),
                      ),
                      const SizedBox(height: 20),
                      MagicButtonToggle<String>(
                        options: _alignmentOptions,
                        value: 'center',
                        vertical: true,
                        appearance: ButtonToggleAppearance.legacy,
                        color: ColorIntent.tertiary,
                        size: size,
                        hideSelectionIndicator: hideSelectionIndicator,
                        disabled: disabled,
                        onChanged: (_) {},
                      ),
                    ],
                  );
                },
              ),
            ),
          );
        },
      ),
    ],
  );
}
