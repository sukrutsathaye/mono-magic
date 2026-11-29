/// Canonical 7-Category Widgetbook use-cases for [MagicShowcaseCatalog].
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';
import '../../src/organisms/showcase_catalog/magic_showcase_catalog.dart';

/// Builds the Widgetbook component entry for [MagicShowcaseCatalog].
WidgetbookComponent buildMagicShowcaseCatalogComponent() {
  return WidgetbookComponent(
    name: 'MagicShowcaseCatalog',
    useCases: [
      WidgetbookUseCase(
        name: 'Interactive Playground',
        builder: (context) => Center(
          child: MagicShowcaseCatalog(
            label: context.knobs.string(label: 'Label', initialValue: 'MagicShowcaseCatalog'),
            disabled: context.knobs.boolean(label: 'Disabled', initialValue: false),
            loading: context.knobs.boolean(label: 'Loading', initialValue: false),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Variants & Appearances',
        builder: (_) => const Center(child: MagicShowcaseCatalog(label: 'Variants')),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(child: MagicShowcaseCatalog(label: 'Sizes & Colors')),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(child: MagicShowcaseCatalog(disabled: true, loading: true)),
      ),
      WidgetbookUseCase(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(child: MagicShowcaseCatalog(label: 'Long overflow edge-case label')),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(child: MagicShowcaseCatalog(child: Icon(Icons.auto_awesome))),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: const Center(child: MagicShowcaseCatalog(label: 'Dark Theme')),
        ),
      ),
    ],
  );
}
