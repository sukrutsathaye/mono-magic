/// Showcase 3.25 use cases for [MagicMenu].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicMenu].
ShowcaseEntry buildMagicMenuComponent() {
  return ShowcaseEntry(
    name: 'MagicMenu',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final triggerLabel = 'Actions';
          final triggerIcon = 'more_vert';
          final triggerType = MenuTriggerType.button;
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: MagicMenu(
              triggerLabel: triggerLabel,
              triggerIcon: triggerIcon,
              triggerType: triggerType,
              color: color,
              size: size,
              disabled: disabled,
              items: const <MenuItemData>[
                MenuItemData(id: 'edit', label: 'Edit Item', iconName: 'edit'),
                MenuItemData(
                  id: 'share',
                  label: 'Share',
                  iconName: 'share',
                  children: <MenuItemData>[
                    MenuItemData(
                      id: 'copy-link',
                      label: 'Copy Link',
                      iconName: 'link',
                    ),
                    MenuItemData(
                      id: 'email',
                      label: 'Send Email',
                      iconName: 'email',
                    ),
                  ],
                ),
                MenuItemData(
                  id: 'delete',
                  label: 'Delete',
                  iconName: 'delete',
                  disabled: true,
                ),
              ],
              onItemSelect: (_) {},
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Icon Trigger',
        builder: (context) {
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: MagicMenu(
              triggerType: MenuTriggerType.icon,
              triggerIcon: 'more_vert',
              triggerLabel: 'More options',
              color: color,
              size: size,
              disabled: disabled,
              items: const <MenuItemData>[
                MenuItemData(
                  id: 'refresh',
                  label: 'Refresh',
                  iconName: 'refresh',
                ),
                MenuItemData(
                  id: 'settings',
                  label: 'Settings',
                  iconName: 'settings',
                ),
              ],
              onItemSelect: (_) {},
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => Center(
          child: Wrap(
            spacing: 12,
            children: <Widget>[
              MagicMenu(
                size: AtomicSize.sm,
                color: ColorIntent.primary,
                triggerLabel: 'SM Primary',
                items: const <MenuItemData>[
                  MenuItemData(id: '1', label: 'Action 1'),
                ],
                onItemSelect: (_) {},
              ),
              MagicMenu(
                size: AtomicSize.lg,
                color: ColorIntent.tertiary,
                triggerLabel: 'LG Tertiary',
                items: const <MenuItemData>[
                  MenuItemData(id: '1', label: 'Action 1'),
                ],
                onItemSelect: (_) {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => Center(
          child: MagicMenu(
            triggerLabel: 'Locked Menu',
            disabled: true,
            items: const <MenuItemData>[
              MenuItemData(id: '1', label: 'Unavailable'),
            ],
            onItemSelect: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: Wrap(
            spacing: 16,
            children: <Widget>[
              MagicMenu(
                triggerLabel: 'Empty Menu',
                items: const <MenuItemData>[],
                onItemSelect: (_) {},
              ),
              MagicMenu(
                triggerLabel: 'Danger Actions',
                color: ColorIntent.error,
                items: const <MenuItemData>[
                  MenuItemData(
                    id: 'del',
                    label: 'Delete Permanently',
                    iconName: 'delete',
                  ),
                ],
                onItemSelect: (_) {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => Center(
          child: MagicMenu(
            triggerType: MenuTriggerType.icon,
            triggerIcon: 'more_horiz',
            triggerLabel: 'Workspace Options',
            color: ColorIntent.secondary,
            items: const <MenuItemData>[
              MenuItemData(id: 'share', label: 'Share', iconName: 'share'),
              MenuItemData(id: 'export', label: 'Export', iconName: 'download'),
            ],
            onItemSelect: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            MagicMenu(
              triggerLabel: 'Dark Menu',
              items: const <MenuItemData>[
                MenuItemData(id: '1', label: 'Profile', iconName: 'person'),
                MenuItemData(id: '2', label: 'Settings', iconName: 'settings'),
              ],
              onItemSelect: (_) {},
            ),
          ),
        ),
      ),
    ],
  );
}
