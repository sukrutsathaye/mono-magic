import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

const List<MagicNavItem> _testNavItems = <MagicNavItem>[
  MagicNavItem(id: 'showcases', label: 'Showcases', icon: 'apps', active: true),
  MagicNavItem(
    id: 'coverage',
    label: 'Coverage',
    icon: 'analytics',
    badgeCount: 4,
  ),
  MagicNavItem(id: 'archived', label: 'Archived', disabled: true),
];

const List<MenuItemData> _testUserMenu = <MenuItemData>[
  MenuItemData(id: 'profile', label: 'Profile', icon: Icons.person),
  MenuItemData(id: 'signout', label: 'Sign out', icon: Icons.logout),
];

Widget _wrap(Widget child) {
  return MaterialApp(
    theme: MagicTheme.azureBlue,
    home: Scaffold(body: child),
  );
}

void main() {
  group('MagicNavbar', () {
    testWidgets('renders brand title, logo, nav items, and triggers onNavigate', (
      tester,
    ) async {
      tester.view.physicalSize = const Size(1280, 800);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      MagicNavItem? navigated;
      await tester.pumpWidget(
        _wrap(
          MagicNavbar(
            testId: 'portal-navbar',
            brandTitle: 'mono-magic',
            brandLogoName: 'auto_awesome',
            items: _testNavItems,
            onNavigate: (item) => navigated = item,
          ),
        ),
      );

      expect(find.byKey(const ValueKey<String>('portal-navbar')), findsOneWidget);
      expect(find.text('mono-magic'), findsOneWidget);
      expect(find.text('Showcases'), findsOneWidget);
      expect(find.text('Coverage'), findsOneWidget);
      expect(find.text('4'), findsOneWidget);

      await tester.tap(find.text('Coverage'));
      await tester.pump();
      expect(navigated?.id, 'coverage');

      // Disabled item should not invoke onNavigate
      navigated = null;
      await tester.tap(find.text('Archived'));
      await tester.pump();
      expect(navigated, isNull);
    });

    testWidgets('cycles theme mode and invokes notification & search callbacks', (
      tester,
    ) async {
      tester.view.physicalSize = const Size(1440, 800);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      MagicThemeMode? nextMode;
      var notifClicks = 0;
      String? lastQuery;

      await tester.pumpWidget(
        _wrap(
          MagicNavbar(
            brandTitle: 'mono-magic',
            searchable: true,
            searchPlaceholder: 'Find UI...',
            onSearchChanged: (q) => lastQuery = q,
            themeMode: MagicThemeMode.light,
            onThemeModeChanged: (m) => nextMode = m,
            notificationCount: 5,
            onNotificationClick: () => notifClicks++,
            userName: 'Ada Lovelace',
            userMenuItems: _testUserMenu,
          ),
        ),
      );

      expect(find.text('5'), findsOneWidget);
      await tester.tap(find.byTooltip('Theme mode: light'));
      await tester.pump();
      expect(nextMode, MagicThemeMode.dark);

      await tester.tap(find.byTooltip('Notifications (5 unread)'));
      await tester.pump();
      expect(notifClicks, 1);

      await tester.enterText(find.byType(TextField).first, 'navbar');
      await tester.pump();
      expect(lastQuery, 'navbar');
    });

    testWidgets(
      'supports disabled, loading, non-elevated neutral surface, avatar, custom slots, and preferredSize',
      (tester) async {
        tester.view.physicalSize = const Size(1280, 800);
        tester.view.devicePixelRatio = 1.0;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);

        const navbar = MagicNavbar(
          brandTitle: 'Disabled',
          brandLogo: Icon(Icons.bolt),
          items: _testNavItems,
          color: ColorIntent.neutral,
          size: AtomicSize.sm,
          elevated: false,
          disabled: true,
          loading: true,
          notificationCount: 0,
          userName: 'Grace Hopper',
          actionsSlot: Text('Beta'),
        );
        expect(navbar.preferredSize.height, 52);

        await tester.pumpWidget(_wrap(navbar));
        expect(find.byIcon(Icons.bolt), findsOneWidget);
        expect(find.byType(MagicProgressIndicator), findsOneWidget);
        expect(find.text('GH'), findsOneWidget);
        expect(find.text('Beta'), findsOneWidget);
      },
    );

    test('computes preferredSize for all 5 AtomicSize tokens', () {
      expect(
        const MagicNavbar(size: AtomicSize.xs).preferredSize.height,
        44,
      );
      expect(
        const MagicNavbar(size: AtomicSize.sm).preferredSize.height,
        52,
      );
      expect(
        const MagicNavbar(size: AtomicSize.md).preferredSize.height,
        64,
      );
      expect(
        const MagicNavbar(size: AtomicSize.lg).preferredSize.height,
        72,
      );
      expect(
        const MagicNavbar(size: AtomicSize.xl).preferredSize.height,
        80,
      );
    });

    testWidgets(
      'renders without RenderFlex overflow on narrow 390x844 phone viewports with search enabled',
      (tester) async {
        tester.view.physicalSize = const Size(390, 844);
        tester.view.devicePixelRatio = 1.0;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);

        await tester.pumpWidget(
          MaterialApp(
            theme: MagicTheme.azureBlue,
            home: Scaffold(
              appBar: MagicNavbar(
                brandTitle: 'mono-magic',
                brandLogoName: 'auto_awesome',
                items: _testNavItems,
                searchable: true,
                searchPlaceholder: 'Search...',
                themeMode: MagicThemeMode.light,
                notificationCount: 4,
                userName: 'Ada Lovelace',
                userMenuItems: _testUserMenu,
              ),
              body: const SizedBox.shrink(),
            ),
          ),
        );

        expect(tester.takeException(), isNull);
        expect(find.text('mono-magic'), findsOneWidget);
      },
    );

    testWidgets(
      'applies contrast foregroundColor to inactive nav buttons on primary surface and preserves href in onNavigate',
      (tester) async {
        tester.view.physicalSize = const Size(1280, 800);
        tester.view.devicePixelRatio = 1.0;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);

        MagicNavItem? navigated;
        const linkedItems = <MagicNavItem>[
          MagicNavItem(
            id: 'showcases',
            label: 'Showcases',
            href: '#/showcases',
            active: true,
          ),
          MagicNavItem(
            id: 'coverage',
            label: 'Coverage',
            href: '#/coverage',
          ),
        ];

        await tester.pumpWidget(
          _wrap(
            MagicNavbar(
              brandTitle: 'mono-magic',
              color: ColorIntent.primary,
              items: linkedItems,
              onNavigate: (item) => navigated = item,
            ),
          ),
        );

        final inactiveButton = tester.widget<MagicButton>(
          find.widgetWithText(MagicButton, 'Coverage'),
        );
        expect(
          inactiveButton.foregroundColor,
          MagicTheme.azureBlue.colorScheme.onPrimary,
        );

        await tester.tap(find.text('Coverage'));
        await tester.pump();
        expect(navigated?.id, 'coverage');
        expect(navigated?.href, '#/coverage');
      },
    );
  });
}


