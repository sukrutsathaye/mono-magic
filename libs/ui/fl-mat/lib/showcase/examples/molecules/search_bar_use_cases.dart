/// Showcase 3.25 use cases for [MagicSearchBar].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicSearchBar].
ShowcaseEntry buildMagicSearchBarComponent() {
  return ShowcaseEntry(
    name: 'MagicSearchBar',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final label = 'Search components';
          final placeholder = 'Type an atom or molecule...';
          final submitLabel = 'Search';
          final appearance = formFieldAppearanceKnob(context);
          final buttonVariant = buttonVariantKnob(context);
          final buttonColor = colorIntentKnob(context, label: 'Button Color');
          final size = atomicSizeKnob(context);
          final loading = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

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
      ShowcaseExample(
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
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => Center(
          child: SizedBox(
            width: 440,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicSearchBar(
                  size: AtomicSize.sm,
                  label: 'SM Search',
                  onSubmitted: (_) {},
                ),
                const SizedBox(height: 10),
                MagicSearchBar(
                  size: AtomicSize.lg,
                  label: 'LG Search',
                  buttonColor: ColorIntent.tertiary,
                  onSubmitted: (_) {},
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
            width: 440,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicSearchBar(
                  label: 'Loading Search',
                  loading: true,
                  onSubmitted: (_) {},
                ),
                const SizedBox(height: 12),
                MagicSearchBar(
                  label: 'Disabled Search',
                  disabled: true,
                  onSubmitted: (_) {},
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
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
      ShowcaseExample(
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
      ShowcaseExample(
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
