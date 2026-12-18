/// Showcase 3.25 use cases for [MagicTabs].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicTabs].
ShowcaseEntry buildMagicTabsComponent() {
  return ShowcaseEntry(
    name: 'MagicTabs',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final orientation = TabsOrientation.horizontal;
          final variant = TabsVariant.primary;
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final scrollable = showcaseInitialBool(false);
          final lazy = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);

          return Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 640, maxHeight: 360),
              child: MagicTabs(
                orientation: orientation,
                variant: variant,
                color: color,
                size: size,
                scrollable: scrollable,
                lazy: lazy,
                disabled: disabled,
                defaultActiveTabId: 'overview',
                items: const <TabItem>[
                  TabItem(
                    id: 'overview',
                    label: 'Overview',
                    iconName: 'dashboard',
                    content:
                        'Overview metrics and Material 3 design system status.',
                  ),
                  TabItem(
                    id: 'alerts',
                    label: 'Alerts',
                    iconName: 'notifications',
                    badgeContent: 4,
                    content: '4 active notifications across workspace CI runs.',
                  ),
                  TabItem(
                    id: 'settings',
                    label: 'Settings',
                    iconName: 'settings',
                    content: 'Configure tokens, contrast palettes, and flags.',
                  ),
                  TabItem(
                    id: 'archived',
                    label: 'Archived',
                    iconName: 'folder',
                    disabled: true,
                    content: 'Disabled archive tab.',
                  ),
                ],
                onTabChange: (_) {},
              ),
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Vertical Secondary Tabs',
        builder: (context) => const Center(
          child: SizedBox(
            width: 560,
            child: MagicTabs(
              orientation: TabsOrientation.vertical,
              variant: TabsVariant.secondary,
              color: ColorIntent.secondary,
              items: <TabItem>[
                TabItem(
                  id: 'profile',
                  label: 'Profile',
                  iconName: 'person',
                  content: 'Manage profile avatar, initials, and display name.',
                ),
                TabItem(
                  id: 'security',
                  label: 'Security',
                  iconName: 'security',
                  badgeContent: 'New',
                  content: 'Configure MFA and active session policies.',
                ),
                TabItem(
                  id: 'billing',
                  label: 'Billing',
                  iconName: 'shopping_bag',
                  content: 'View usage invoices and subscription tiers.',
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(
          child: SizedBox(
            width: 520,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicTabs(
                  size: AtomicSize.sm,
                  color: ColorIntent.primary,
                  items: <TabItem>[
                    TabItem(
                      id: 'a',
                      label: 'SM Tab 1',
                      content: 'Compact content.',
                    ),
                    TabItem(
                      id: 'b',
                      label: 'SM Tab 2',
                      content: 'Second panel.',
                    ),
                  ],
                ),
                SizedBox(height: 16),
                MagicTabs(
                  size: AtomicSize.lg,
                  color: ColorIntent.tertiary,
                  variant: TabsVariant.secondary,
                  items: <TabItem>[
                    TabItem(
                      id: 'a',
                      label: 'LG Tab 1',
                      content: 'Spacious content.',
                    ),
                    TabItem(
                      id: 'b',
                      label: 'LG Tab 2',
                      content: 'Second panel.',
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(
          child: SizedBox(
            width: 520,
            child: MagicTabs(
              items: <TabItem>[
                TabItem(
                  id: 'a',
                  label: 'Locked Overview',
                  disabled: true,
                  content: 'Locked.',
                ),
                TabItem(
                  id: 'b',
                  label: 'Locked Settings',
                  disabled: true,
                  content: 'Locked.',
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => const Center(
          child: SizedBox(
            width: 440,
            child: MagicTabs(
              scrollable: true,
              color: ColorIntent.error,
              items: <TabItem>[
                TabItem(
                  id: '1',
                  label: 'Incidents',
                  badgeContent: 9,
                  content: 'Active error alerts.',
                ),
                TabItem(
                  id: '2',
                  label: 'Diagnostics',
                  content: 'Stack traces.',
                ),
                TabItem(
                  id: '3',
                  label: 'Performance',
                  content: 'Latency metrics.',
                ),
                TabItem(id: '4', label: 'Compliance', content: 'Audit trails.'),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            const SizedBox(
              width: 520,
              child: MagicTabs(
                items: <TabItem>[
                  TabItem(
                    id: 'o',
                    label: 'Overview',
                    iconName: 'dashboard',
                    content: 'Dark mode overview panel.',
                  ),
                  TabItem(
                    id: 'a',
                    label: 'Alerts',
                    iconName: 'notifications',
                    badgeContent: 3,
                    content: 'Dark mode alerts panel.',
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    ],
  );
}
