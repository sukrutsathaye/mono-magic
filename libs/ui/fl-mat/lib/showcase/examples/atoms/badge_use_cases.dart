/// Showcase 3.25 use cases for [MagicBadge].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicBadge].
ShowcaseEntry buildBadgeComponent() {
  return ShowcaseEntry(
    name: 'MagicBadge',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final content = '7';
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final position = BadgePosition.aboveAfter;
          final overlap = showcaseInitialBool(true);
          final hidden = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: MagicBadge(
              content: content.isEmpty ? null : content,
              color: color,
              size: size,
              position: position,
              overlap: overlap,
              hidden: hidden,
              disabled: disabled,
              child: const Icon(Icons.notifications_outlined, size: 32),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Positions & Colors Gallery',
        builder: (context) {
          final size = atomicSizeKnob(context);
          final overlap = showcaseInitialBool(true);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  Wrap(
                    spacing: 32,
                    runSpacing: 24,
                    alignment: WrapAlignment.center,
                    children: <Widget>[
                      for (final pos in BadgePosition.values)
                        Column(
                          mainAxisSize: MainAxisSize.min,
                          children: <Widget>[
                            MagicBadge(
                              content: '4',
                              position: pos,
                              size: size,
                              overlap: overlap,
                              disabled: disabled,
                              child: const Icon(Icons.mail_outline, size: 28),
                            ),
                            const SizedBox(height: 10),
                            Text(pos.name),
                          ],
                        ),
                    ],
                  ),
                  const SizedBox(height: 28),
                  Wrap(
                    spacing: 28,
                    runSpacing: 20,
                    alignment: WrapAlignment.center,
                    children: <Widget>[
                      for (final intent in ColorIntent.values)
                        MagicBadge(
                          content: '99+',
                          color: intent,
                          size: size,
                          overlap: overlap,
                          disabled: disabled,
                          child: Chip(label: Text(intent.name)),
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
        name: 'Dot & Icon Fallback Gallery',
        builder: (context) {
          final color = colorIntentKnob(
            context,
            initialValue: ColorIntent.error,
          );
          final disabled = showcaseInitialBool(false);

          return Center(
            child: Wrap(
              spacing: 32,
              runSpacing: 24,
              alignment: WrapAlignment.center,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: <Widget>[
                for (final sz in AtomicSize.values)
                  Column(
                    mainAxisSize: MainAxisSize.min,
                    children: <Widget>[
                      MagicBadge(
                        size: sz,
                        color: color,
                        disabled: disabled,
                        iconName: 'notifications',
                        description: 'Unread notifications',
                      ),
                      const SizedBox(height: 8),
                      Text('Dot (${sz.name})'),
                    ],
                  ),
                MagicBadge(
                  content: 'NEW',
                  color: ColorIntent.success,
                  disabled: disabled,
                  label: 'Inbox',
                ),
                MagicBadge(
                  content: 3,
                  overlap: false,
                  color: ColorIntent.warning,
                  disabled: disabled,
                  icon: Icons.shopping_cart_outlined,
                ),
              ],
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(
          child: Wrap(
            spacing: 24,
            children: <Widget>[
              MagicBadge(
                content: '5',
                disabled: true,
                child: Icon(Icons.mail_outline, size: 28),
              ),
              MagicBadge(
                content: '12',
                hidden: true,
                child: Icon(Icons.notifications_outlined, size: 28),
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(
          child: Wrap(
            spacing: 24,
            children: <Widget>[
              MagicBadge(
                content: '999+',
                color: ColorIntent.error,
                child: Icon(Icons.error_outline, size: 28),
              ),
              MagicBadge(
                content: '0',
                overlap: false,
                color: ColorIntent.neutral,
                label: 'Zero Count Label',
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(
          child: MagicBadge(
            content: 'NEW',
            color: ColorIntent.tertiary,
            overlap: false,
            child: Chip(label: Text('Releases')),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            const Wrap(
              spacing: 24,
              children: <Widget>[
                MagicBadge(
                  content: '7',
                  color: ColorIntent.primary,
                  child: Icon(Icons.mail_outline, size: 28),
                ),
                MagicBadge(
                  content: '99+',
                  color: ColorIntent.error,
                  child: Icon(Icons.notifications_outlined, size: 28),
                ),
              ],
            ),
          ),
        ),
      ),
    ],
  );
}
