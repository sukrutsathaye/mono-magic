/// Showcase 3.25 use cases for [MagicBreadcrumbs].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicBreadcrumbs].
ShowcaseEntry buildMagicBreadcrumbsComponent() {
  return ShowcaseEntry(
    name: 'MagicBreadcrumbs',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Trail Playground',
        builder: (context) {
          final separator = '/';
          final collapseMiddle = showcaseInitialBool(false);
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          final disabled = showcaseInitialBool(false);

          return _BreadcrumbsPlayground(
            separator: separator.isEmpty ? '/' : separator,
            maxItems: collapseMiddle ? 3 : null,
            color: color,
            size: size,
            disabled: disabled,
          );
        },
      ),
      ShowcaseExample(
        name: 'Collapsed Chevron Trail',
        builder: (context) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: MagicBreadcrumbs(
              separator: '›',
              maxItems: 3,
              itemsBeforeCollapse: 1,
              itemsAfterCollapse: 2,
              items: const <MagicBreadcrumbItem>[
                MagicBreadcrumbItem(
                  id: 'home',
                  label: 'Home',
                  iconName: 'home',
                ),
                MagicBreadcrumbItem(id: 'org', label: 'MonoMagic'),
                MagicBreadcrumbItem(id: 'libs', label: 'Libraries'),
                MagicBreadcrumbItem(id: 'ui', label: 'UI'),
                MagicBreadcrumbItem(
                  id: 'fl-mat',
                  label: 'Flutter M3',
                  current: true,
                ),
              ],
              onItemTap: (_) {},
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              MagicBreadcrumbs(
                size: AtomicSize.sm,
                color: ColorIntent.primary,
                items: const <MagicBreadcrumbItem>[
                  MagicBreadcrumbItem(id: '1', label: 'Home'),
                  MagicBreadcrumbItem(id: '2', label: 'Docs', current: true),
                ],
                onItemTap: (_) {},
              ),
              const SizedBox(height: 12),
              MagicBreadcrumbs(
                size: AtomicSize.lg,
                color: ColorIntent.tertiary,
                items: const <MagicBreadcrumbItem>[
                  MagicBreadcrumbItem(id: '1', label: 'Home'),
                  MagicBreadcrumbItem(id: '2', label: 'Tokens', current: true),
                ],
                onItemTap: (_) {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => Center(
          child: MagicBreadcrumbs(
            disabled: true,
            items: const <MagicBreadcrumbItem>[
              MagicBreadcrumbItem(id: '1', label: 'Root', iconName: 'folder'),
              MagicBreadcrumbItem(id: '2', label: 'Restricted', disabled: true),
              MagicBreadcrumbItem(id: '3', label: 'Settings', current: true),
            ],
            onItemTap: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              const MagicBreadcrumbs(items: <MagicBreadcrumbItem>[]),
              const SizedBox(height: 8),
              MagicBreadcrumbs(
                color: ColorIntent.error,
                items: const <MagicBreadcrumbItem>[
                  MagicBreadcrumbItem(
                    id: 'root',
                    label: 'Workspace Root Only',
                    current: true,
                  ),
                ],
                onItemTap: (_) {},
              ),
            ],
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => Center(
          child: MagicBreadcrumbs(
            separator: '→',
            color: ColorIntent.secondary,
            items: const <MagicBreadcrumbItem>[
              MagicBreadcrumbItem(id: 'h', label: 'Home', iconName: 'home'),
              MagicBreadcrumbItem(
                id: 'c',
                label: 'Catalog',
                iconName: 'folder',
              ),
              MagicBreadcrumbItem(id: 'd', label: 'Details', current: true),
            ],
            onItemTap: (_) {},
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            MagicBreadcrumbs(
              separator: '›',
              items: const <MagicBreadcrumbItem>[
                MagicBreadcrumbItem(
                  id: 'home',
                  label: 'Home',
                  iconName: 'home',
                ),
                MagicBreadcrumbItem(id: 'ui', label: 'UI'),
                MagicBreadcrumbItem(
                  id: 'fl',
                  label: 'Flutter M3',
                  current: true,
                ),
              ],
              onItemTap: (_) {},
            ),
          ),
        ),
      ),
    ],
  );
}

class _BreadcrumbsPlayground extends StatefulWidget {
  const _BreadcrumbsPlayground({
    required this.separator,
    required this.maxItems,
    required this.color,
    required this.size,
    required this.disabled,
  });

  final String separator;
  final int? maxItems;
  final ColorIntent color;
  final AtomicSize size;
  final bool disabled;

  @override
  State<_BreadcrumbsPlayground> createState() => _BreadcrumbsPlaygroundState();
}

class _BreadcrumbsPlaygroundState extends State<_BreadcrumbsPlayground> {
  static const List<MagicBreadcrumbItem> _fullTrail = <MagicBreadcrumbItem>[
    MagicBreadcrumbItem(id: 'root', label: 'Home', iconName: 'home'),
    MagicBreadcrumbItem(
      id: 'workspace',
      label: 'Workspace',
      iconName: 'folder',
    ),
    MagicBreadcrumbItem(id: 'packages', label: 'Packages'),
    MagicBreadcrumbItem(id: 'molecules', label: 'Molecules'),
    MagicBreadcrumbItem(id: 'breadcrumbs', label: 'Breadcrumbs'),
  ];

  int _activeLength = _fullTrail.length;

  @override
  Widget build(BuildContext context) {
    final List<MagicBreadcrumbItem> visibleItems = <MagicBreadcrumbItem>[
      for (int i = 0; i < _activeLength; i++)
        _fullTrail[i].copyWith(current: i == _activeLength - 1),
    ];

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            MagicBreadcrumbs(
              items: visibleItems,
              separator: widget.separator,
              maxItems: widget.maxItems,
              color: widget.color,
              size: widget.size,
              disabled: widget.disabled,
              onItemTap: (item) {
                final idx = _fullTrail.indexWhere((e) => e.id == item.id);
                if (idx >= 0) {
                  setState(() => _activeLength = idx + 1);
                }
              },
            ),
            const SizedBox(height: 16),
            if (_activeLength < _fullTrail.length)
              MagicButton(
                label: 'Restore Full Path',
                variant: ButtonVariant.tonal,
                onPressed: () =>
                    setState(() => _activeLength = _fullTrail.length),
              ),
          ],
        ),
      ),
    );
  }
}
