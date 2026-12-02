/// Canonical 7-Category Widgetbook use-cases for [MagicShowcaseCatalog].
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';

import '../../src/atoms/button/magic_button.dart';
import '../../src/interfaces/atomic_interfaces.dart';
import '../../src/organisms/showcase_catalog/magic_showcase_catalog.dart';
import '../widgetbook_helpers.dart';

const List<MagicShowcaseItem> _sampleItems = <MagicShowcaseItem>[
  MagicShowcaseItem(
    id: 'react-mui',
    title: 'React + MUI v9',
    packageName: '@mono-magic/react-mui',
    category: 'storybook',
    framework: 'React 19',
    description:
        'Material 3 React component library with Storybook visual tests.',
    tags: <String>['react', 'mui', 'm3'],
    primaryHref: '#react-mui',
    primaryLabel: 'Open Storybook',
    secondaryHref: '#react-mui-cov',
    secondaryLabel: 'Coverage',
    metrics: <MagicShowcaseMetric>[
      MagicShowcaseMetric(label: 'Lines', value: 93, threshold: 80),
      MagicShowcaseMetric(label: 'Branches', value: 86, threshold: 80),
    ],
    status: MagicShowcaseStatus.passing,
  ),
  MagicShowcaseItem(
    id: 'ng-mat',
    title: 'Angular + Material v22',
    packageName: '@mono-magic/ng-mat',
    category: 'storybook',
    framework: 'Angular 22',
    description: 'Signal-first standalone Angular Material components.',
    tags: <String>['angular', 'signals'],
    primaryHref: '#ng-mat',
    primaryLabel: 'Open Storybook',
    secondaryHref: '#ng-mat-cov',
    secondaryLabel: 'Coverage',
    metrics: <MagicShowcaseMetric>[
      MagicShowcaseMetric(label: 'Lines', value: 89, threshold: 80),
    ],
    status: MagicShowcaseStatus.passing,
  ),
  MagicShowcaseItem(
    id: 'fl-mat',
    title: 'Flutter Material 3',
    packageName: '@mono-magic/fl-mat',
    category: 'widgetbook',
    framework: 'Flutter >=3.50',
    description: 'Cross-platform Material 3 widgets and Widgetbook catalog.',
    tags: <String>['flutter', 'dart'],
    primaryHref: '#fl-mat',
    primaryLabel: 'Open Widgetbook',
    metrics: <MagicShowcaseMetric>[
      MagicShowcaseMetric(label: 'Lines', value: 74, threshold: 80),
    ],
    status: MagicShowcaseStatus.warning,
  ),
  MagicShowcaseItem(
    id: 'ts-core',
    title: 'TypeScript Core Utils',
    packageName: '@mono-magic/ts-core',
    category: 'utils',
    framework: 'TypeScript',
    description: 'Pure Result monads, guards, and immutable helpers.',
    tags: <String>['utils', 'result'],
    primaryHref: '#ts-core',
    primaryLabel: 'Inspect Docs',
    metrics: <MagicShowcaseMetric>[
      MagicShowcaseMetric(label: 'Lines', value: 97, threshold: 90),
    ],
    status: MagicShowcaseStatus.passing,
  ),
];

Widget _frame(Widget child) {
  return SingleChildScrollView(
    padding: const EdgeInsets.all(16),
    child: child,
  );
}

/// Builds the Widgetbook component entry for [MagicShowcaseCatalog].
WidgetbookComponent buildMagicShowcaseCatalogComponent() {
  return WidgetbookComponent(
    name: 'MagicShowcaseCatalog',
    isInitiallyExpanded: false,
    useCases: <WidgetbookUseCase>[
      WidgetbookUseCase(
        name: 'Default (Interactive)',
        builder: (context) {
          final title = context.knobs.string(
            label: 'Title',
            initialValue: 'Monorepo Showcases',
          );
          final searchable = context.knobs.boolean(
            label: 'Searchable',
            initialValue: true,
          );
          final loading = context.knobs.boolean(
            label: 'Loading',
            initialValue: false,
          );
          final disabled = context.knobs.boolean(
            label: 'Disabled',
            initialValue: false,
          );
          final color = context.knobs.object.dropdown<ColorIntent>(
            label: 'Color',
            options: ColorIntent.values,
            initialOption: ColorIntent.primary,
            labelBuilder: (value) => value.name,
          );
          final size = context.knobs.object.dropdown<AtomicSize>(
            label: 'Size',
            options: AtomicSize.values,
            initialOption: AtomicSize.md,
            labelBuilder: (value) => value.name,
          );
          return _frame(
            MagicShowcaseCatalog(
              title: title,
              subtitle:
                  'Interactive component libraries, widgetbooks, and utility packages.',
              items: _sampleItems,
              searchable: searchable,
              columns: 2,
              loading: loading,
              disabled: disabled,
              color: color,
              size: size,
            ),
          );
        },
      ),
      WidgetbookUseCase(
        name: 'Variants (3-Column Grid)',
        builder: (context) => _frame(
          MagicShowcaseCatalog(
            title: '3-Column Showcase Grid',
            subtitle: 'Compact multi-column catalog layout.',
            items: _sampleItems.take(3).toList(),
            columns: 3,
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Colors',
        builder: (context) => _frame(
          MagicShowcaseCatalog(
            title: 'Secondary Compact Catalog',
            color: ColorIntent.secondary,
            size: AtomicSize.sm,
            columns: 2,
            items: _sampleItems.take(2).toList(),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Interactive States (Statuses)',
        builder: (context) => _frame(
          const MagicShowcaseCatalog(
            title: 'Health & Threshold Matrix',
            subtitle: 'Passing, Warning, Failing, and Pending indicators.',
            columns: 2,
            items: <MagicShowcaseItem>[
              MagicShowcaseItem(
                id: 's-pass',
                title: 'Passing Library',
                category: 'storybook',
                metrics: <MagicShowcaseMetric>[
                  MagicShowcaseMetric(label: 'Lines', value: 94, threshold: 80),
                ],
                status: MagicShowcaseStatus.passing,
                primaryLabel: 'Inspect',
              ),
              MagicShowcaseItem(
                id: 's-warn',
                title: 'Warning Library',
                category: 'widgetbook',
                metrics: <MagicShowcaseMetric>[
                  MagicShowcaseMetric(label: 'Lines', value: 72, threshold: 80),
                ],
                status: MagicShowcaseStatus.warning,
                primaryLabel: 'Inspect',
              ),
              MagicShowcaseItem(
                id: 's-fail',
                title: 'Failing Library',
                category: 'utils',
                metrics: <MagicShowcaseMetric>[
                  MagicShowcaseMetric(label: 'Lines', value: 48, threshold: 80),
                ],
                status: MagicShowcaseStatus.failing,
                primaryLabel: 'Debug',
              ),
              MagicShowcaseItem(
                id: 's-pend',
                title: 'Pending Library',
                category: 'data-access',
                status: MagicShowcaseStatus.pending,
                primaryLabel: 'Queue Build',
              ),
            ],
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading',
        builder: (context) => _frame(
          MagicShowcaseCatalog(
            title: 'Syncing Catalog',
            loading: true,
            disabled: true,
            columns: 2,
            items: _sampleItems.take(2).toList(),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Error & Edge Cases (Empty)',
        builder: (context) => _frame(
          const MagicShowcaseCatalog(
            title: 'Empty Catalog State',
            items: <MagicShowcaseItem>[],
            emptyMessage: 'No packages match your active filter criteria.',
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Composition',
        builder: (context) => _frame(
          MagicShowcaseCatalog(
            title: 'Composed Showcase Portal',
            columns: 2,
            items: _sampleItems.take(2).toList(),
            headerActions: MagicButton(
              variant: ButtonVariant.tonal,
              size: AtomicSize.sm,
              label: 'Refresh Manifest',
              onPressed: () {},
            ),
            cardFooterBuilder: (ctx, item) => Text(
              'Category: ${item.category}',
              style: Theme.of(ctx).textTheme.labelSmall,
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme Preview',
        builder: (_) => _frame(
          darkThemePreview(
            MagicShowcaseCatalog(
              title: 'Dark Mode Showcase Portal',
              subtitle: 'Adaptive Material 3 dark surfaces.',
              columns: 2,
              items: _sampleItems.take(2).toList(),
            ),
          ),
        ),
      ),
    ],
  );
}
