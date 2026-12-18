/// Showcase 3.25 use cases for [MagicToolTip].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicToolTip].
ShowcaseEntry buildToolTipComponent() {
  return ShowcaseEntry(
    name: 'MagicToolTip',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final message = 'Hover or tap to inspect action details';
          final label = 'Inspect Element';
          final position = ToolTipPosition.below;
          final touchGestures = ToolTipTouchGestures.auto;
          final disabled = showcaseInitialBool(false);

          return Center(
            child: MagicToolTip(
              message: message,
              position: position,
              touchGestures: touchGestures,
              disabled: disabled,
              child: MagicButton(
                label: label,
                variant: ButtonVariant.tonal,
                onPressed: () {},
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'All 6 Positions Gallery',
        builder: (context) {
          final touchGestures = ToolTipTouchGestures.on;
          final disabled = showcaseInitialBool(false);

          return Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Wrap(
                spacing: 16,
                runSpacing: 16,
                alignment: WrapAlignment.center,
                children: <Widget>[
                  for (final pos in ToolTipPosition.values)
                    MagicToolTip(
                      message: 'Tooltip positioned ${pos.name}',
                      position: pos,
                      touchGestures: touchGestures,
                      disabled: disabled,
                      child: MagicButton(
                        label: pos.name,
                        variant: ButtonVariant.outlined,
                        onPressed: () {},
                      ),
                    ),
                ],
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => Center(
          child: Wrap(
            spacing: 16,
            children: <Widget>[
              MagicToolTip(
                message: 'Primary action hint',
                child: MagicButton(
                  size: AtomicSize.sm,
                  color: ColorIntent.primary,
                  label: 'SM Primary',
                  onPressed: () {},
                ),
              ),
              MagicToolTip(
                message: 'Tertiary action hint',
                child: MagicButton(
                  size: AtomicSize.lg,
                  color: ColorIntent.tertiary,
                  label: 'LG Tertiary',
                  onPressed: () {},
                ),
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => Center(
          child: MagicToolTip(
            message: 'Suppressed when disabled',
            disabled: true,
            child: MagicButton(
              label: 'Tooltip Disabled',
              variant: ButtonVariant.outlined,
              onPressed: () {},
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: Wrap(
            spacing: 16,
            children: <Widget>[
              MagicToolTip(
                message: '',
                child: MagicButton(
                  label: 'Empty Message',
                  variant: ButtonVariant.outlined,
                  onPressed: () {},
                ),
              ),
              MagicToolTip(
                message: 'This action permanently purges cached build artifacts and cannot be undone.',
                child: MagicButton(
                  label: 'Long Warning',
                  color: ColorIntent.error,
                  onPressed: () {},
                ),
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(
          child: MagicToolTip(
            message: 'Custom icon trigger tooltip',
            position: ToolTipPosition.below,
            child: Icon(Icons.info_outline, size: 32),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            MagicToolTip(
              message: 'Dark palette tooltip',
              child: MagicButton(label: 'Dark Trigger', onPressed: () {}),
            ),
          ),
        ),
      ),
    ],
  );
}
