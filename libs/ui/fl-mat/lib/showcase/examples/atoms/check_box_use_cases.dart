/// Showcase 3.25 use cases for [MagicCheckBox].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicCheckBox].
ShowcaseEntry buildCheckBoxComponent() {
  return ShowcaseEntry(
    name: 'MagicCheckBox',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final label = 'Accept terms and conditions';
          final checked = showcaseInitialBool(true);
          final indeterminate = showcaseInitialBool(false);
          final labelPosition = CheckBoxLabelPosition.after;
          final requiredField = showcaseInitialBool(false);
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          var currentChecked = checked;

          return Center(
            child: StatefulBuilder(
              builder: (context, setState) {
                return MagicCheckBox(
                  label: label,
                  checked: currentChecked,
                  indeterminate: indeterminate,
                  labelPosition: labelPosition,
                  requiredField: requiredField,
                  color: color,
                  size: size,
                  disabled: disabled,
                  onChanged: (next) => setState(() => currentChecked = next),
                );
              },
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Subtasks Hierarchy',
        builder: (context) {
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          var tasks = const <CheckBoxTask>[
            CheckBoxTask(
              id: 'release',
              name: 'Release Checklist',
              subtasks: <CheckBoxTask>[
                CheckBoxTask(
                  id: 'lint',
                  name: 'Run flutter analyze',
                  checked: true,
                ),
                CheckBoxTask(
                  id: 'tests',
                  name: 'Verify widget test coverage >= 85%',
                  checked: false,
                ),
                CheckBoxTask(
                  id: 'docs',
                  name: 'Publish Widgetbook catalog',
                  checked: true,
                ),
              ],
            ),
          ];

          return Center(
            child: StatefulBuilder(
              builder: (context, setState) {
                return MagicCheckBox(
                  tasks: tasks,
                  color: color,
                  size: size,
                  disabled: disabled,
                  onTasksChanged: (next) => setState(() => tasks = next),
                );
              },
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Sizes & Colors Gallery',
        builder: (context) {
          final indeterminate = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Wrap(
                    spacing: 20,
                    runSpacing: 12,
                    children: <Widget>[
                      for (final sz in AtomicSize.values)
                        MagicCheckBox(
                          label: 'Size ${sz.name}',
                          size: sz,
                          checked: true,
                          indeterminate: indeterminate,
                          disabled: disabled,
                          onChanged: (_) {},
                        ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Wrap(
                    spacing: 20,
                    runSpacing: 12,
                    children: <Widget>[
                      for (final intent in ColorIntent.values)
                        MagicCheckBox(
                          label: intent.name,
                          color: intent,
                          checked: true,
                          indeterminate: indeterminate,
                          disabled: disabled,
                          onChanged: (_) {},
                        ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              MagicCheckBox(
                label: 'Disabled Unchecked',
                checked: false,
                disabled: true,
                onChanged: (_) {},
              ),
              MagicCheckBox(
                label: 'Disabled Checked',
                checked: true,
                disabled: true,
                onChanged: (_) {},
              ),
              MagicCheckBox(
                label: 'Disabled Indeterminate',
                indeterminate: true,
                disabled: true,
                onChanged: (_) {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: MagicCheckBox(
            label: 'Accept required security & compliance policy',
            color: ColorIntent.error,
            requiredField: true,
            checked: false,
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => Center(
          child: MagicCheckBox(
            label: 'Label placed before indicator',
            labelPosition: CheckBoxLabelPosition.before,
            color: ColorIntent.tertiary,
            checked: true,
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                MagicCheckBox(
                  label: 'Dark Primary Checked',
                  checked: true,
                  onChanged: (_) {},
                ),
                MagicCheckBox(
                  label: 'Dark Tertiary Indeterminate',
                  color: ColorIntent.tertiary,
                  indeterminate: true,
                  onChanged: (_) {},
                ),
              ],
            ),
          ),
        ),
      ),
    ],
  );
}
