/// Canonical 7-Category Widgetbook use-cases for [MagicAuthForm].
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';
import '../../src/organisms/auth_form/magic_auth_form.dart';

/// Builds the Widgetbook component entry for [MagicAuthForm].
WidgetbookComponent buildMagicAuthFormComponent() {
  return WidgetbookComponent(
    name: 'MagicAuthForm',
    useCases: [
      WidgetbookUseCase(
        name: 'Interactive Playground',
        builder: (context) => Center(
          child: MagicAuthForm(
            label: context.knobs.string(label: 'Label', initialValue: 'MagicAuthForm'),
            disabled: context.knobs.boolean(label: 'Disabled', initialValue: false),
            loading: context.knobs.boolean(label: 'Loading', initialValue: false),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Variants & Appearances',
        builder: (_) => const Center(child: MagicAuthForm(label: 'Variants')),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(child: MagicAuthForm(label: 'Sizes & Colors')),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(child: MagicAuthForm(disabled: true, loading: true)),
      ),
      WidgetbookUseCase(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(child: MagicAuthForm(label: 'Long overflow edge-case label')),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(child: MagicAuthForm(child: Icon(Icons.auto_awesome))),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: const Center(child: MagicAuthForm(label: 'Dark Theme')),
        ),
      ),
    ],
  );
}
