/// Canonical 7-Category showcase use-cases for [MagicSidebar].
library;

import 'package:flutter/material.dart';

import '../../models.dart';

import '../../../src/interfaces/atomic_interfaces.dart';
import '../../../src/organisms/sidebar/magic_sidebar.dart';
import '../../helpers.dart';

const List<MagicSidebarItem> _sampleItems = <MagicSidebarItem>[
  MagicSidebarItem(
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'home',
    badgeCount: 3,
    badgeColor: ColorIntent.primary,
  ),
  MagicSidebarItem(
    id: 'projects',
    label: 'Projects',
    icon: 'folder',
    children: <MagicSidebarItem>[
      MagicSidebarItem(id: 'mono-magic', label: 'mono-magic', icon: 'star'),
      MagicSidebarItem(id: 'analytics', label: 'Analytics', icon: 'info'),
    ],
  ),
  MagicSidebarItem(
    id: 'alerts',
    label: 'Alerts',
    icon: 'notifications',
    badgeCount: 7,
    badgeColor: ColorIntent.error,
  ),
];

const List<MagicSidebarGroup> _sampleGroups = <MagicSidebarGroup>[
  MagicSidebarGroup(
    id: 'workspace',
    title: 'Workspace',
    collapsible: true,
    items: _sampleItems,
  ),
  MagicSidebarGroup(
    id: 'admin',
    title: 'Administration',
    collapsible: true,
    items: <MagicSidebarItem>[
      MagicSidebarItem(id: 'settings', label: 'Settings', icon: 'settings'),
      MagicSidebarItem(
        id: 'audit',
        label: 'Audit Logs',
        icon: 'security',
        disabled: true,
      ),
    ],
  ),
];

Widget _frame(Widget child) {
  return SingleChildScrollView(
    padding: const EdgeInsets.all(16),
    child: SizedBox(height: 840, child: child),
  );
}

/// Builds the Widgetbook component entry for [MagicSidebar].
ShowcaseEntry buildMagicSidebarComponent() {
  return ShowcaseEntry(
    name: 'MagicSidebar',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Default (Interactive)',
        builder: (context) {
          final title = 'Mono-Magic';
          final subtitle = 'Workspace Console';
          final collapsed = showcaseInitialBool(false);
          final showCollapseToggle = showcaseInitialBool(true);
          final disabled = showcaseInitialBool(false);
          final loading = showcaseInitialBool(false);
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          return _frame(
            MagicSidebar(
              headerTitle: title,
              headerSubtitle: subtitle,
              headerLogoName: 'auto_awesome',
              groups: _sampleGroups,
              activeItemId: 'dashboard',
              collapsed: collapsed,
              showCollapseToggle: showCollapseToggle,
              disabled: disabled,
              loading: loading,
              color: color,
              size: size,
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Variants (Persistent, Mini & Modal)',
        builder: (context) => SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          scrollDirection: Axis.horizontal,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              const SizedBox(
                height: 840,
                child: MagicSidebar(
                  headerTitle: 'Persistent',
                  items: _sampleItems,
                  activeItemId: 'dashboard',
                ),
              ),
              const SizedBox(width: 16),
              const SizedBox(
                height: 840,
                child: MagicSidebar(
                  variant: MagicSidebarVariant.mini,
                  collapsed: true,
                  items: _sampleItems,
                  activeItemId: 'alerts',
                ),
              ),
              const SizedBox(width: 16),
              SizedBox(
                width: 340,
                height: 840,
                child: MagicSidebar(
                  variant: MagicSidebarVariant.modal,
                  open: true,
                  disablePortal: true,
                  headerTitle: 'Modal Drawer',
                  items: _sampleItems,
                  activeItemId: 'projects',
                ),
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Sizes & Colors',
        builder: (context) => _frame(
          const MagicSidebar(
            headerTitle: 'Secondary Compact',
            headerSubtitle: 'Small density',
            items: _sampleItems,
            activeItemId: 'projects',
            color: ColorIntent.secondary,
            size: AtomicSize.sm,
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading',
        builder: (context) => _frame(
          const MagicSidebar(
            headerTitle: 'Syncing Navigation',
            items: _sampleItems,
            disabled: true,
            loading: true,
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (context) => _frame(
          const MagicSidebar(
            headerTitle:
                'Deep Nested & Overflowing Workspace Navigation Header',
            items: <MagicSidebarItem>[
              MagicSidebarItem(
                id: 'root',
                label: 'Level 0 — Very Long Navigation Label That Truncates Cleanly',
                icon: 'folder',
                children: <MagicSidebarItem>[
                  MagicSidebarItem(
                    id: 'l1',
                    label: 'Level 1',
                    children: <MagicSidebarItem>[
                      MagicSidebarItem(
                        id: 'l2',
                        label: 'Level 2',
                        children: <MagicSidebarItem>[
                          MagicSidebarItem(id: 'l3', label: 'Level 3'),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ],
            activeItemId: 'l3',
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Composition',
        builder: (context) => _frame(
          const MagicSidebar(
            headerTitle: 'Custom Slots',
            headerLogo: Icon(Icons.auto_awesome),
            groups: _sampleGroups,
            activeItemId: 'dashboard',
            footerContent: Padding(
              padding: EdgeInsets.all(8),
              child: Text('v2.0.0 • Enterprise'),
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme',
        builder: (context) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: _frame(
            const MagicSidebar(
              headerTitle: 'Dark Sidebar',
              headerSubtitle: 'Material 3 Dark',
              groups: _sampleGroups,
              activeItemId: 'dashboard',
              showCollapseToggle: true,
            ),
          ),
        ),
      ),
    ],
  );
}
