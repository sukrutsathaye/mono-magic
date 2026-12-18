import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

const List<MagicSidebarItem> _sampleItems = <MagicSidebarItem>[
  MagicSidebarItem(
    id: 'home',
    label: 'Dashboard',
    icon: 'dashboard',
    active: true,
  ),
  MagicSidebarItem(
    id: 'projects',
    label: 'Projects',
    icon: 'folder',
    badgeCount: 5,
    children: <MagicSidebarItem>[
      MagicSidebarItem(id: 'proj-alpha', label: 'Alpha', icon: 'star'),
      MagicSidebarItem(
        id: 'proj-beta',
        label: 'Beta',
        icon: 'bolt',
        disabled: true,
      ),
    ],
  ),
  MagicSidebarItem(
    id: 'settings',
    label: 'Settings',
    icon: 'settings',
    disabled: true,
  ),
];

const List<MagicSidebarGroup> _sampleGroups = <MagicSidebarGroup>[
  MagicSidebarGroup(
    id: 'workspace',
    title: 'Workspace',
    icon: 'workspaces',
    collapsible: true,
    defaultExpanded: true,
    items: <MagicSidebarItem>[
      MagicSidebarItem(
        id: 'analytics',
        label: 'Analytics',
        icon: 'analytics',
        badgeCount: 2,
      ),
    ],
  ),
  MagicSidebarGroup(
    id: 'resources',
    title: 'Resources',
    icon: 'book',
    collapsible: false,
    items: <MagicSidebarItem>[
      MagicSidebarItem(id: 'docs', label: 'Documentation', icon: 'menu_book'),
    ],
  ),
];

Widget _wrap(Widget child) {
  return MaterialApp(
    theme: MagicTheme.byPalette(MagicPaletteName.azureBlue),
    home: Scaffold(body: SingleChildScrollView(child: child)),
  );
}

void main() {
  group('MagicSidebar', () {
    testWidgets('renders persistent sidebar, nested items, groups, and fires onSelect', (
      WidgetTester tester,
    ) async {
      MagicSidebarItem? selected;
      await tester.pumpWidget(
        _wrap(
          MagicSidebar(
            testId: 'sidebar',
            headerTitle: 'mono-magic',
            headerSubtitle: 'Platform Console',
            headerLogoName: 'auto_awesome',
            items: _sampleItems,
            groups: _sampleGroups,
            footerContent: const Text('v1.0.0'),
            onSelect: (item) => selected = item,
          ),
        ),
      );

      expect(find.text('mono-magic'), findsOneWidget);
      expect(find.text('Platform Console'), findsOneWidget);
      expect(find.text('Workspace'), findsOneWidget);
      expect(find.text('Alpha'), findsOneWidget);
      expect(find.text('Documentation'), findsOneWidget);
      expect(find.text('v1.0.0'), findsOneWidget);

      await tester.tap(find.text('Alpha'));
      await tester.pumpAndSettle();
      expect(selected?.id, 'proj-alpha');

      selected = null;
      await tester.tap(find.text('Settings'));
      await tester.pumpAndSettle();
      expect(selected, isNull);
    });

    testWidgets('toggles mini collapsed mode and handles modal close', (
      WidgetTester tester,
    ) async {
      bool? collapsedState;
      await tester.pumpWidget(
        _wrap(
          MagicSidebar(
            testId: 'mini',
            variant: MagicSidebarVariant.mini,
            headerTitle: 'HiddenTitle',
            items: _sampleItems,
            groups: _sampleGroups,
            showCollapseToggle: true,
            onCollapsedChange: (next) => collapsedState = next,
          ),
        ),
      );

      expect(find.text('HiddenTitle'), findsNothing);
      await tester.tap(find.byKey(const ValueKey<String>('mini-collapse-toggle')));
      await tester.pumpAndSettle();
      expect(collapsedState, isFalse);
      expect(find.text('HiddenTitle'), findsOneWidget);

      bool? openState;
      await tester.pumpWidget(
        _wrap(
          MagicSidebar(
            testId: 'modal',
            variant: MagicSidebarVariant.modal,
            position: MagicSidebarPosition.right,
            open: true,
            disablePortal: true,
            headerTitle: 'Drawer',
            items: _sampleItems,
            onOpenChange: (next) => openState = next,
          ),
        ),
      );

      expect(find.byKey(const ValueKey<String>('modal-modal-inline')), findsOneWidget);
      await tester.tap(find.byKey(const ValueKey<String>('modal-close')));
      await tester.pumpAndSettle();
      expect(openState, isFalse);
    });

    testWidgets('guards max nesting depth and respects disabled/loading', (
      WidgetTester tester,
    ) async {
      const deepItem = MagicSidebarItem(
        id: 'd0',
        label: 'Depth 0',
        children: <MagicSidebarItem>[
          MagicSidebarItem(
            id: 'd1',
            label: 'Depth 1',
            children: <MagicSidebarItem>[
              MagicSidebarItem(
                id: 'd2',
                label: 'Depth 2',
                children: <MagicSidebarItem>[
                  MagicSidebarItem(
                    id: 'd3',
                    label: 'Depth 3',
                    children: <MagicSidebarItem>[
                      MagicSidebarItem(
                        id: 'd4',
                        label: 'Depth 4',
                        children: <MagicSidebarItem>[
                          MagicSidebarItem(id: 'd5', label: 'Depth 5'),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
        ],
      );

      await tester.pumpWidget(
        _wrap(
          const MagicSidebar(
            testId: 'deep',
            items: <MagicSidebarItem>[deepItem],
            activeItemId: 'd0',
            disabled: true,
            loading: true,
          ),
        ),
      );

      expect(find.text('Depth 4'), findsOneWidget);
      expect(find.text('Depth 5'), findsNothing);
    });
  });
}
