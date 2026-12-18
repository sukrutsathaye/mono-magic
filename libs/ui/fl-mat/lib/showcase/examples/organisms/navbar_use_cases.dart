/// Canonical 7-Category showcase use-cases for [MagicNavbar].
library;

import 'package:flutter/material.dart';

import '../../models.dart';

import '../../../src/interfaces/atomic_interfaces.dart';
import '../../../src/organisms/navbar/magic_navbar.dart';
import '../../helpers.dart';

const List<MagicNavItem> _sampleItems = <MagicNavItem>[
  MagicNavItem(id: 'showcases', label: 'Showcases', icon: 'apps', active: true),
  MagicNavItem(
    id: 'coverage',
    label: 'Coverage',
    icon: 'analytics',
    badgeCount: 3,
  ),
  MagicNavItem(id: 'docs', label: 'Docs', icon: 'menu_book'),
];

const List<MenuItemData> _sampleUserMenu = <MenuItemData>[
  MenuItemData(id: 'profile', label: 'Profile', icon: Icons.person),
  MenuItemData(id: 'settings', label: 'Settings', icon: Icons.settings),
];

class _InteractiveNavbarPreview extends StatefulWidget {
  const _InteractiveNavbarPreview({
    required this.brandTitle,
    required this.color,
    required this.size,
    required this.elevated,
    required this.disabled,
    required this.loading,
  });

  final String brandTitle;
  final ColorIntent color;
  final AtomicSize size;
  final bool elevated;
  final bool disabled;
  final bool loading;

  @override
  State<_InteractiveNavbarPreview> createState() =>
      _InteractiveNavbarPreviewState();
}

class _InteractiveNavbarPreviewState extends State<_InteractiveNavbarPreview> {
  String _activeId = 'showcases';
  MagicThemeMode _themeMode = MagicThemeMode.light;

  @override
  Widget build(BuildContext context) {
    final items = _sampleItems
        .map(
          (item) => MagicNavItem(
            id: item.id,
            label: item.label,
            icon: item.icon,
            badgeCount: item.badgeCount,
            active: item.id == _activeId,
            disabled: item.disabled,
          ),
        )
        .toList();

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        MagicNavbar(
          brandTitle: widget.brandTitle,
          brandLogoName: 'auto_awesome',
          items: items,
          themeMode: _themeMode,
          elevated: widget.elevated,
          notificationCount: 4,
          userName: 'Ada Lovelace',
          userMenuItems: _sampleUserMenu,
          color: widget.color,
          size: widget.size,
          disabled: widget.disabled,
          loading: widget.loading,
          onNavigate: (item) => setState(() => _activeId = item.id),
          onThemeModeChanged: (mode) => setState(() => _themeMode = mode),
          onNotificationClick: () {},
        ),
      ],
    );
  }
}

/// Builds the Widgetbook component entry for [MagicNavbar].
ShowcaseEntry buildMagicNavbarComponent() {
  return ShowcaseEntry(
    name: 'MagicNavbar',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) => _InteractiveNavbarPreview(
          brandTitle: 'mono-magic',
          color: colorIntentKnob(context),
          size: atomicSizeKnob(context),
          elevated: true,
          disabled: false,
          loading: false,
        ),
      ),
      ShowcaseExample(
        name: 'Variants & Appearances',
        builder: (_) => const Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            MagicNavbar(
              brandTitle: 'Elevated Primary',
              items: _sampleItems,
              elevated: true,
            ),
            SizedBox(height: 12),
            MagicNavbar(
              brandTitle: 'Flat Neutral Surface',
              items: _sampleItems,
              color: ColorIntent.neutral,
              elevated: false,
            ),
          ],
        ),
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => const Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            MagicNavbar(
              brandTitle: 'SM Secondary',
              size: AtomicSize.sm,
              color: ColorIntent.secondary,
              items: _sampleItems,
            ),
            SizedBox(height: 8),
            MagicNavbar(
              brandTitle: 'LG Tertiary',
              size: AtomicSize.lg,
              color: ColorIntent.tertiary,
              items: _sampleItems,
            ),
          ],
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => const MagicNavbar(
          brandTitle: 'Syncing...',
          items: _sampleItems,
          disabled: true,
          loading: true,
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => const MagicNavbar(
          brandTitle: 'Error Alert Mode',
          color: ColorIntent.error,
          items: <MagicNavItem>[
            MagicNavItem(id: 'a', label: 'Overview', active: true),
            MagicNavItem(id: 'b', label: 'Locked', disabled: true),
            MagicNavItem(id: 'c', label: 'Incidents', badgeCount: 99),
          ],
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => const MagicNavbar(
          brandTitle: 'Portal Studio',
          brandLogoName: 'auto_awesome',
          items: _sampleItems,
          userName: 'Grace Hopper',
          actionsSlot: Chip(label: Text('Beta')),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: const MagicNavbar(
            brandTitle: 'mono-magic Dark',
            items: _sampleItems,
            themeMode: MagicThemeMode.dark,
            color: ColorIntent.neutral,
          ),
        ),
      ),
    ],
  );
}
