/// Widgetbook 3.25 use cases for [MagicToolTip].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';

import '../widgetbook_helpers.dart';

/// Builds the [WidgetbookComponent] catalog entry for [MagicToolTip].
WidgetbookComponent buildToolTipComponent() {
  return WidgetbookComponent(
    name: 'MagicToolTip',
    isInitiallyExpanded: false,
    useCases: <WidgetbookUseCase>[
      WidgetbookUseCase(
        name: 'Interactive Playground',
        builder: (context) {
          final message = context.knobs.string(
            label: 'Message',
            initialValue: 'Hover or tap to inspect action details',
          );
          final label = context.knobs.string(
            label: 'Label',
            initialValue: 'Inspect Element',
          );
          final position = context.knobs.object.dropdown<ToolTipPosition>(
            label: 'Position',
            options: ToolTipPosition.values,
            initialOption: ToolTipPosition.below,
            labelBuilder: (value) => value.name,
          );
          final touchGestures =
              context.knobs.object.dropdown<ToolTipTouchGestures>(
                label: 'Touch Gestures',
                options: ToolTipTouchGestures.values,
                initialOption: ToolTipTouchGestures.auto,
                labelBuilder: (value) => value.name,
              );
          final disabled = context.knobs.boolean(
            label: 'Disabled',
            initialValue: false,
          );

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
      WidgetbookUseCase(
        name: 'All 6 Positions Gallery',
        builder: (context) {
          final touchGestures =
              context.knobs.object.dropdown<ToolTipTouchGestures>(
                label: 'Touch Gestures',
                options: ToolTipTouchGestures.values,
                initialOption: ToolTipTouchGestures.on,
                labelBuilder: (value) => value.name,
              );
          final disabled = context.knobs.boolean(
            label: 'Disabled',
            initialValue: false,
          );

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
      WidgetbookUseCase(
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
      WidgetbookUseCase(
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
      WidgetbookUseCase(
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
                message:
                    'This action permanently purges cached build artifacts and cannot be undone.',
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
      WidgetbookUseCase(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(
          child: MagicToolTip(
            message: 'Custom icon trigger tooltip',
            position: ToolTipPosition.below,
            child: Icon(Icons.info_outline, size: 32),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            MagicToolTip(
              message: 'Dark palette tooltip',
              child: MagicButton(
                label: 'Dark Trigger',
                onPressed: () {},
              ),
            ),
          ),
        ),
      ),
    ],
  );
}
