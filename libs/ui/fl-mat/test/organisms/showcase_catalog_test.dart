import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

const List<MagicShowcaseItem> _sampleItems = <MagicShowcaseItem>[
  MagicShowcaseItem(
    id: 'react-mui',
    title: 'React + MUI v9',
    packageName: '@mono-magic/react-mui',
    category: 'storybook',
    framework: 'React 19',
    description: 'Material 3 React component library.',
    tags: <String>['react', 'mui'],
    primaryHref: './react-mui/',
    primaryLabel: 'Open Storybook',
    secondaryHref: './coverage/react-mui/',
    secondaryLabel: 'Coverage',
    metrics: <MagicShowcaseMetric>[
      MagicShowcaseMetric(label: 'Lines', value: 93, threshold: 80),
      MagicShowcaseMetric(label: 'Branches', value: 72, threshold: 80),
    ],
    status: MagicShowcaseStatus.passing,
  ),
  MagicShowcaseItem(
    id: 'fl-mat',
    title: 'Flutter Material 3',
    packageName: '@mono-magic/fl-mat',
    category: 'widgetbook',
    framework: 'Flutter >=3.50',
    description: 'Cross-platform Material 3 widgets.',
    tags: <String>['flutter', 'dart'],
    primaryLabel: 'Open Widgetbook',
    metrics: <MagicShowcaseMetric>[
      MagicShowcaseMetric(label: 'Lines', value: 55, threshold: 80),
    ],
    status: MagicShowcaseStatus.warning,
  ),
  MagicShowcaseItem(
    id: 'ts-core',
    title: 'TypeScript Core Utils',
    category: 'utils',
    description: 'Pure Result monads and guards.',
    primaryLabel: 'Inspect',
    status: MagicShowcaseStatus.failing,
  ),
  MagicShowcaseItem(
    id: 'py-nlp',
    title: 'Python NLP Utils',
    category: 'utils',
    description: 'Tokenization helpers.',
    status: MagicShowcaseStatus.pending,
  ),
];

Widget _wrap(Widget child) {
  return MaterialApp(
    theme: MagicTheme.azureBlue,
    home: Scaffold(
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: child,
      ),
    ),
  );
}

void main() {
  group('MagicShowcaseCatalog (fl-mat)', () {
    testWidgets('renders header, cards, status badges, metrics, and actions', (
      tester,
    ) async {
      tester.view.physicalSize = const Size(1280, 900);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(
        _wrap(
          const MagicShowcaseCatalog(
            title: 'Monorepo Showcases',
            subtitle: 'Explore interactive component catalogs.',
            items: _sampleItems,
            columns: 2,
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Monorepo Showcases'), findsOneWidget);
      expect(
        find.text('Explore interactive component catalogs.'),
        findsOneWidget,
      );
      expect(
        find.byKey(const ValueKey<String>('showcase-card-react-mui')),
        findsOneWidget,
      );
      expect(
        find.byKey(const ValueKey<String>('showcase-card-fl-mat')),
        findsOneWidget,
      );
      expect(find.text('Passing'), findsOneWidget);
      expect(find.text('Warning'), findsOneWidget);
      expect(find.text('Failing'), findsOneWidget);
      expect(find.text('Pending'), findsOneWidget);
      expect(find.text('93%'), findsOneWidget);
      expect(find.text('Open Storybook'), findsOneWidget);
      expect(find.text('Coverage'), findsOneWidget);
    });

    testWidgets('filters cards via category chips and fires onCategoryChange', (
      tester,
    ) async {
      tester.view.physicalSize = const Size(1280, 900);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      String? selectedCategory;
      await tester.pumpWidget(
        _wrap(
          MagicShowcaseCatalog(
            items: _sampleItems,
            onCategoryChange: (cat) => selectedCategory = cat,
          ),
        ),
      );
      await tester.pumpAndSettle();

      await tester.tap(find.text('widgetbook'));
      await tester.pumpAndSettle();

      expect(selectedCategory, 'widgetbook');
      expect(
        find.byKey(const ValueKey<String>('showcase-card-fl-mat')),
        findsOneWidget,
      );
      expect(
        find.byKey(const ValueKey<String>('showcase-card-react-mui')),
        findsNothing,
      );

      await tester.tap(find.text('All'));
      await tester.pumpAndSettle();
      expect(
        find.byKey(const ValueKey<String>('showcase-card-react-mui')),
        findsOneWidget,
      );
    });

    testWidgets('filters cards via search bar and shows emptyMessage', (
      tester,
    ) async {
      tester.view.physicalSize = const Size(1280, 900);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      String? lastQuery;
      await tester.pumpWidget(
        _wrap(
          MagicShowcaseCatalog(
            items: _sampleItems,
            searchable: true,
            searchPlaceholder: 'Search packages...',
            emptyMessage: 'Nothing matched.',
            onSearchChange: (q) => lastQuery = q,
          ),
        ),
      );
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField).first, 'flutter');
      await tester.pumpAndSettle();
      expect(lastQuery, 'flutter');
      expect(
        find.byKey(const ValueKey<String>('showcase-card-fl-mat')),
        findsOneWidget,
      );
      expect(
        find.byKey(const ValueKey<String>('showcase-card-react-mui')),
        findsNothing,
      );

      await tester.enterText(find.byType(TextField).first, 'non-existent-xyz');
      await tester.pumpAndSettle();
      expect(find.text('Nothing matched.'), findsOneWidget);
    });

    testWidgets('invokes onSelectItem and renders loading & custom slots', (
      tester,
    ) async {
      tester.view.physicalSize = const Size(1280, 900);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      MagicShowcaseItem? selected;
      await tester.pumpWidget(
        _wrap(
          MagicShowcaseCatalog(
            items: <MagicShowcaseItem>[_sampleItems[2]],
            loading: true,
            onSelectItem: (item) => selected = item,
            headerActions: const Text('Custom Action'),
            cardFooterBuilder: (_, item) => Text('Footer ${item.id}'),
          ),
        ),
      );
      await tester.pump();

      expect(
        find.byKey(const ValueKey<String>('showcase-catalog-loading')),
        findsOneWidget,
      );
      expect(find.text('Custom Action'), findsOneWidget);
      expect(find.text('Footer ts-core'), findsOneWidget);

      await tester.tap(find.text('Inspect'));
      await tester.pump();
      expect(selected?.id, 'ts-core');
    });

    testWidgets(
      'renders cleanly on 390x844 phone viewport with zero RenderFlex overflow',
      (tester) async {
        tester.view.physicalSize = const Size(390, 844);
        tester.view.devicePixelRatio = 1.0;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);

        await tester.pumpWidget(
          _wrap(
            const MagicShowcaseCatalog(
              title: 'Mobile Showcase Catalog',
              subtitle: 'Responsive single-column phone layout.',
              items: _sampleItems,
              searchable: true,
              columns: 3,
            ),
          ),
        );
        await tester.pumpAndSettle();

        expect(tester.takeException(), isNull);
        expect(find.text('Mobile Showcase Catalog'), findsOneWidget);
        expect(
          find.byKey(const ValueKey<String>('showcase-card-react-mui')),
          findsOneWidget,
        );
      },
    );
  });
}
