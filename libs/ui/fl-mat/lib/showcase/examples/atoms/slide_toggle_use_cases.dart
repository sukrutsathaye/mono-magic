/// Showcase 3.25 use cases for [MagicSlideToggle].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicSlideToggle].
ShowcaseEntry buildSlideToggleComponent() {
  return ShowcaseEntry(
    name: 'MagicSlideToggle',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final label = 'Enable Notifications';
          final checked = showcaseInitialBool(true);
          final hideIcon = showcaseInitialBool(false);
          final labelPosition = SlideToggleLabelPosition.after;
          final requiredField = showcaseInitialBool(false);
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          var currentChecked = checked;

          return Center(
            child: StatefulBuilder(
              builder: (context, setState) {
                return MagicSlideToggle(
                  label: label,
                  checked: currentChecked,
                  hideIcon: hideIcon,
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
        name: 'Sizes, Colors & Label Positions Gallery',
        builder: (context) {
          final hideIcon = showcaseInitialBool(false);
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
                        MagicSlideToggle(
                          label: sz.name.toUpperCase(),
                          size: sz,
                          checked: true,
                          hideIcon: hideIcon,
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
                        MagicSlideToggle(
                          label: intent.name,
                          color: intent,
                          checked: true,
                          hideIcon: hideIcon,
                          disabled: disabled,
                          onChanged: (_) {},
                        ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Wrap(
                    spacing: 24,
                    runSpacing: 12,
                    children: <Widget>[
                      MagicSlideToggle(
                        label: 'Label Before',
                        labelPosition: SlideToggleLabelPosition.before,
                        checked: true,
                        hideIcon: hideIcon,
                        disabled: disabled,
                        onChanged: (_) {},
                      ),
                      MagicSlideToggle(
                        label: 'No Thumb Icon',
                        hideIcon: true,
                        checked: false,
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
        name: 'Variants & Appearances',
        builder: (_) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              MagicSlideToggle(
                label: 'Standard Checked',
                checked: true,
                onChanged: (_) {},
              ),
              MagicSlideToggle(
                label: 'Hide Thumb Icon',
                hideIcon: true,
                checked: true,
                onChanged: (_) {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              MagicSlideToggle(
                label: 'Disabled Off',
                checked: false,
                disabled: true,
                onChanged: (_) {},
              ),
              MagicSlideToggle(
                label: 'Disabled On',
                checked: true,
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
          child: MagicSlideToggle(
            label: 'Override safety lock for protected branches',
            color: ColorIntent.error,
            checked: false,
            onChanged: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => Center(
          child: MagicSlideToggle(
            label: 'Compact notifications (Label Before)',
            labelPosition: SlideToggleLabelPosition.before,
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
                MagicSlideToggle(
                  label: 'Dark Mode Enabled',
                  checked: true,
                  onChanged: (_) {},
                ),
                MagicSlideToggle(
                  label: 'Auto-Sync',
                  color: ColorIntent.tertiary,
                  checked: false,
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
