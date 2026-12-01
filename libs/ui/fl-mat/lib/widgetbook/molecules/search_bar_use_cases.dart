/// Widgetbook 3.25 use cases for [MagicSearchBar].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';

import '../widgetbook_helpers.dart';

/// Builds the [WidgetbookComponent] catalog entry for [MagicSearchBar].
WidgetbookComponent buildMagicSearchBarComponent() {
  return WidgetbookComponent(
    name: 'MagicSearchBar',
    isInitiallyExpanded: false,
    useCases: <WidgetbookUseCase>[
      WidgetbookUseCase(
        name: 'Interactive Playground',
        builder: (context) {
          final label = context.knobs.string(
            label: 'Label',
            initialValue: 'Search components',
          );
          final placeholder = context.knobs.string(
            label: 'Placeholder',
            initialValue: 'Type an atom or molecule...',
          );
          final submitLabel = context.knobs.string(
            label: 'Submit Label',
            initialValue: 'Search',
          );
          final appearance = formFieldAppearanceKnob(context);
          final buttonVariant = buttonVariantKnob(context);
          final buttonColor = colorIntentKnob(context, label: 'Button Color');
          final size = atomicSizeKnob(context);
          final loading = context.knobs.boolean(
            label: 'Loading',
            initialValue: false,
          );
          final disabled = context.knobs.boolean(
            label: 'Disabled',
            initialValue: false,
          );

          return Center(
            child: SizedBox(
              width: 440,
              child: MagicSearchBar(
                label: label,
                placeholder: placeholder,
                submitLabel: submitLabel,
                appearance: appearance,
                buttonVariant: buttonVariant,
                buttonColor: buttonColor,
                size: size,
                loading: loading,
                disabled: disabled,
                onSubmitted: (_) {},
              ),
            ),
          );
        },
      ),
      WidgetbookUseCase(
        name: 'Variants & Appearances',
        builder: (_) => Center(
          child: SizedBox(
            width: 440,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicSearchBar(
                  label: 'Outlined Search',
                  appearance: FormFieldAppearance.outlined,
                  buttonVariant: ButtonVariant.filled,
                  onSubmitted: (_) {},
                ),
                const SizedBox(height: 12),
                MagicSearchBar(
                  label: 'Filled Tonal Search',
                  appearance: FormFieldAppearance.filled,
                  buttonVariant: ButtonVariant.tonal,
                  buttonColor: ColorIntent.secondary,
                  onSubmitted: (_) {},
                ),
              ],
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Color Intents',
        builder: (_) => Center(
          child: SizedBox(
            width: 440,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicSearchBar(size: AtomicSize.sm, label: 'SM Search', onSubmitted: (_) {}),
                const SizedBox(height: 10),
                MagicSearchBar(size: AtomicSize.lg, label: 'LG Search', buttonColor: ColorIntent.tertiary, onSubmitted: (_) {}),
              ],
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading States',
        builder: (_) => Center(
          child: SizedBox(
            width: 440,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicSearchBar(label: 'Loading Search', loading: true, onSubmitted: (_) {}),
                const SizedBox(height: 12),
                MagicSearchBar(label: 'Disabled Search', disabled: true, onSubmitted: (_) {}),
              ],
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: SizedBox(
            width: 400,
            child: MagicSearchBar(
              label: 'Incident Filter',
              buttonColor: ColorIntent.error,
              placeholder: 'Filter critical workspace alerts...',
              submitLabel: 'Filter',
              onSubmitted: (_) {},
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Icons',
        builder: (_) => Center(
          child: SizedBox(
            width: 440,
            child: MagicSearchBar(
              label: 'Catalog Query',
              submitLabel: 'Apply',
              buttonVariant: ButtonVariant.outlined,
              buttonColor: ColorIntent.tertiary,
              onSubmitted: (_) {},
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            SizedBox(
              width: 440,
              child: MagicSearchBar(
                label: 'Dark Search',
                placeholder: 'Search dark palette...',
                onSubmitted: (_) {},
              ),
            ),
          ),
        ),
      ),
    ],
  );
}
