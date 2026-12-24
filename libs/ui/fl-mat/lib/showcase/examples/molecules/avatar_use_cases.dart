/// Showcase 3.25 use cases for [MagicAvatar] and [MagicAvatarGroup].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicAvatar].
ShowcaseEntry buildMagicAvatarComponent() {
  return ShowcaseEntry(
    name: 'MagicAvatar',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Avatar & Group',
        builder: (context) {
          final name = 'Ada Lovelace';
          final size = atomicSizeKnob(context);
          final color = colorIntentKnob(context);
          final shape = AvatarShape.circle;
          final status = AvatarStatus.online;
          final spacing = AvatarGroupSpacing.normal;
          final disabled = showcaseInitialBool(false);

          return Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicAvatar(
                  name: name,
                  size: size,
                  color: color,
                  shape: shape,
                  status: status,
                  disabled: disabled,
                ),
                const SizedBox(height: 24),
                MagicAvatarGroup(
                  size: size,
                  spacing: spacing,
                  max: 3,
                  disabled: disabled,
                  items: const <AvatarGroupItem>[
                    AvatarGroupItem(
                      name: 'Ada Lovelace',
                      color: ColorIntent.primary,
                      status: AvatarStatus.online,
                    ),
                    AvatarGroupItem(
                      name: 'Grace Hopper',
                      color: ColorIntent.secondary,
                      status: AvatarStatus.busy,
                    ),
                    AvatarGroupItem(
                      name: 'Alan Turing',
                      color: ColorIntent.tertiary,
                      status: AvatarStatus.offline,
                    ),
                    AvatarGroupItem(
                      name: 'Linus Torvalds',
                      color: ColorIntent.success,
                    ),
                    AvatarGroupItem(
                      name: 'Margaret Hamilton',
                      color: ColorIntent.warning,
                    ),
                  ],
                ),
              ],
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Sizes, Shapes & Fallback Matrix',
        builder: (context) => Center(
          child: Wrap(
            spacing: 16,
            runSpacing: 16,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: const <Widget>[
              MagicAvatar(
                initials: 'XS',
                size: AtomicSize.xs,
                color: ColorIntent.primary,
              ),
              MagicAvatar(
                name: 'Samira Khan',
                size: AtomicSize.sm,
                shape: AvatarShape.rounded,
                color: ColorIntent.secondary,
                status: AvatarStatus.online,
              ),
              MagicAvatar(
                iconName: 'person',
                size: AtomicSize.md,
                shape: AvatarShape.square,
                color: ColorIntent.tertiary,
                status: AvatarStatus.busy,
              ),
              MagicAvatar(
                name: 'Carlos Mendez',
                size: AtomicSize.lg,
                color: ColorIntent.success,
                status: AvatarStatus.offline,
              ),
              MagicAvatar(
                initials: 'XL',
                size: AtomicSize.xl,
                color: ColorIntent.error,
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(
          child: Wrap(
            spacing: 16,
            children: <Widget>[
              MagicAvatar(
                name: 'Offline User',
                color: ColorIntent.neutral,
                status: AvatarStatus.offline,
                disabled: true,
              ),
              MagicAvatar(
                iconName: 'person',
                color: ColorIntent.neutral,
                disabled: true,
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(
          child: Wrap(
            spacing: 16,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: <Widget>[
              MagicAvatar(color: ColorIntent.error),
              MagicAvatar(name: 'Cher', color: ColorIntent.warning),
              MagicAvatarGroup(items: <AvatarGroupItem>[], max: 3),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => const Center(
          child: MagicAvatarGroup(
            max: 3,
            spacing: AvatarGroupSpacing.tight,
            items: <AvatarGroupItem>[
              AvatarGroupItem(
                name: 'Ada Lovelace',
                color: ColorIntent.primary,
                status: AvatarStatus.online,
              ),
              AvatarGroupItem(
                name: 'Grace Hopper',
                color: ColorIntent.secondary,
                status: AvatarStatus.busy,
              ),
              AvatarGroupItem(name: 'Alan Turing', color: ColorIntent.tertiary),
              AvatarGroupItem(
                name: 'Linus Torvalds',
                color: ColorIntent.success,
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            const Wrap(
              spacing: 16,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: <Widget>[
                MagicAvatar(
                  name: 'Ada Lovelace',
                  color: ColorIntent.primary,
                  status: AvatarStatus.online,
                ),
                MagicAvatar(
                  name: 'Grace Hopper',
                  color: ColorIntent.secondary,
                  status: AvatarStatus.busy,
                ),
                MagicAvatar(color: ColorIntent.tertiary),
              ],
            ),
          ),
        ),
      ),
    ],
  );
}
