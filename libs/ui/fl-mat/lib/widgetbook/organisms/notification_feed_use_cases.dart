/// Canonical 7-Category Widgetbook use-cases for [MagicNotificationFeed].
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';
import '../../src/organisms/notification_feed/magic_notification_feed.dart';

/// Builds the Widgetbook component entry for [MagicNotificationFeed].
WidgetbookComponent buildMagicNotificationFeedComponent() {
  return WidgetbookComponent(
    name: 'MagicNotificationFeed',
    useCases: [
      WidgetbookUseCase(
        name: 'Interactive Playground',
        builder: (context) => Center(
          child: MagicNotificationFeed(
            label: context.knobs.string(label: 'Label', initialValue: 'MagicNotificationFeed'),
            disabled: context.knobs.boolean(label: 'Disabled', initialValue: false),
            loading: context.knobs.boolean(label: 'Loading', initialValue: false),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Variants & Appearances',
        builder: (_) => const Center(child: MagicNotificationFeed(label: 'Variants')),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(child: MagicNotificationFeed(label: 'Sizes & Colors')),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(child: MagicNotificationFeed(disabled: true, loading: true)),
      ),
      WidgetbookUseCase(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(child: MagicNotificationFeed(label: 'Long overflow edge-case label')),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(child: MagicNotificationFeed(child: Icon(Icons.auto_awesome))),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: const Center(child: MagicNotificationFeed(label: 'Dark Theme')),
        ),
      ),
    ],
  );
}
