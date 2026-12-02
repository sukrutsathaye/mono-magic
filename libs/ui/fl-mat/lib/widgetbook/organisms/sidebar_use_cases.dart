/// Canonical 7-Category Widgetbook use-cases for [MagicSidebar].
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';
import '../../src/organisms/sidebar/magic_sidebar.dart';

/// Builds the Widgetbook component entry for [MagicSidebar].
WidgetbookComponent buildMagicSidebarComponent() {
  return WidgetbookComponent(
    name: 'MagicSidebar',
    useCases: [
      WidgetbookUseCase(
        name: 'Interactive Playground',
        builder: (context) => Center(
          child: MagicSidebar(
            label: context.knobs.string(label: 'Label', initialValue: 'MagicSidebar'),
            disabled: context.knobs.boolean(label: 'Disabled', initialValue: false),
            loading: context.knobs.boolean(label: 'Loading', initialValue: false),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Variants & Appearances',
        builder: (_) => const Center(child: MagicSidebar(label: 'Variants')),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(child: MagicSidebar(label: 'Sizes & Colors')),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(child: MagicSidebar(disabled: true, loading: true)),
      ),
      WidgetbookUseCase(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(child: MagicSidebar(label: 'Long overflow edge-case label')),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(child: MagicSidebar(child: Icon(Icons.auto_awesome))),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: const Center(child: MagicSidebar(label: 'Dark Theme')),
        ),
      ),
    ],
  );
}
