/// Canonical 7-Category Widgetbook use-cases for [MagicDataTable].
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';
import '../../src/organisms/data_table/magic_data_table.dart';

/// Builds the Widgetbook component entry for [MagicDataTable].
WidgetbookComponent buildMagicDataTableComponent() {
  return WidgetbookComponent(
    name: 'MagicDataTable',
    useCases: [
      WidgetbookUseCase(
        name: 'Interactive Playground',
        builder: (context) => Center(
          child: MagicDataTable(
            label: context.knobs.string(label: 'Label', initialValue: 'MagicDataTable'),
            disabled: context.knobs.boolean(label: 'Disabled', initialValue: false),
            loading: context.knobs.boolean(label: 'Loading', initialValue: false),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Variants & Appearances',
        builder: (_) => const Center(child: MagicDataTable(label: 'Variants')),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(child: MagicDataTable(label: 'Sizes & Colors')),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(child: MagicDataTable(disabled: true, loading: true)),
      ),
      WidgetbookUseCase(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(child: MagicDataTable(label: 'Long overflow edge-case label')),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(child: MagicDataTable(child: Icon(Icons.auto_awesome))),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: const Center(child: MagicDataTable(label: 'Dark Theme')),
        ),
      ),
    ],
  );
}
