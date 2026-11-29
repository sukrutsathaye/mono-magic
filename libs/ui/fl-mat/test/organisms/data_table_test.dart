import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

const List<MagicDataTableColumn<Map<String, Object>>> _columns =
    <MagicDataTableColumn<Map<String, Object>>>[
      MagicDataTableColumn<Map<String, Object>>(
        id: 'name',
        header: 'Project',
        accessorKey: 'name',
        sortable: true,
      ),
      MagicDataTableColumn<Map<String, Object>>(
        id: 'language',
        header: 'Language',
        accessorKey: 'language',
        sortable: true,
      ),
      MagicDataTableColumn<Map<String, Object>>(
        id: 'coverage',
        header: 'Coverage',
        accessorKey: 'coverage',
        align: MagicDataTableAlign.right,
        sortable: true,
      ),
    ];

const List<Map<String, Object>> _rows = <Map<String, Object>>[
  <String, Object>{
    'id': 'react-mui',
    'name': 'react-mui',
    'language': 'TypeScript',
    'coverage': 92,
  },
  <String, Object>{
    'id': 'fl-mat',
    'name': 'fl-mat',
    'language': 'Dart',
    'coverage': 84,
  },
  <String, Object>{
    'id': 'ng-mat',
    'name': 'ng-mat',
    'language': 'TypeScript',
    'coverage': 89,
  },
  <String, Object>{
    'id': 'rn-paper',
    'name': 'rn-paper',
    'language': 'TypeScript',
    'coverage': 86,
  },
];

Widget _wrap(Widget child) {
  return MaterialApp(
    theme: MagicTheme.azureBlue,
    home: Scaffold(
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(12),
        child: child,
      ),
    ),
  );
}

void main() {
  group('MagicDataTable', () {
    testWidgets('renders caption, headers, and rows', (tester) async {
      await tester.pumpWidget(
        _wrap(
          const MagicDataTable<Map<String, Object>>(
            testId: 'coverage-table',
            caption: 'Package Coverage',
            columns: _columns,
            rows: _rows,
          ),
        ),
      );

      expect(find.byKey(const ValueKey<String>('coverage-table')), findsOneWidget);
      expect(find.text('Package Coverage'), findsOneWidget);
      expect(find.text('Project'), findsOneWidget);
      expect(find.text('react-mui'), findsOneWidget);
      expect(find.text('Dart'), findsOneWidget);
    });

    testWidgets('sorts ascending and descending on sortable header tap', (
      tester,
    ) async {
      String? sortedColumn;
      MagicSortDirection? sortedDir;

      await tester.pumpWidget(
        _wrap(
          MagicDataTable<Map<String, Object>>(
            columns: _columns,
            rows: _rows,
            onSortChange: (colId, dir) {
              sortedColumn = colId;
              sortedDir = dir;
            },
          ),
        ),
      );

      await tester.tap(find.text('Coverage'));
      await tester.pump();
      expect(sortedColumn, 'coverage');
      expect(sortedDir, MagicSortDirection.asc);

      await tester.tap(find.text('Coverage'));
      await tester.pump();
      expect(sortedDir, MagicSortDirection.desc);
    });

    testWidgets('filters rows via integrated search bar and shows empty state', (
      tester,
    ) async {
      await tester.pumpWidget(
        _wrap(
          const MagicDataTable<Map<String, Object>>(
            columns: _columns,
            rows: _rows,
            searchable: true,
            emptyMessage: 'No packages matched.',
          ),
        ),
      );

      await tester.enterText(find.byType(TextField), 'Dart');
      await tester.pump();
      expect(find.text('fl-mat'), findsOneWidget);
      expect(find.text('react-mui'), findsNothing);

      await tester.enterText(find.byType(TextField), 'missing-item');
      await tester.pump();
      expect(find.text('No packages matched.'), findsOneWidget);
    });

    testWidgets('expands row detail panels via expandedRowBuilder', (
      tester,
    ) async {
      List<String> expanded = <String>[];

      await tester.pumpWidget(
        _wrap(
          MagicDataTable<Map<String, Object>>(
            columns: _columns,
            rows: _rows.sublist(0, 2),
            expandable: true,
            onExpandedRowKeysChange: (keys) => expanded = keys,
            expandedRowBuilder: (context, row, index) =>
                Text('File breakdown for ${row['name']}'),
          ),
        ),
      );

      await tester.tap(find.byTooltip('Expand row').first);
      await tester.pump();

      expect(expanded, <String>['react-mui']);
      expect(find.text('File breakdown for react-mui'), findsOneWidget);
    });

    testWidgets('paginates rows and invokes onPageChange', (tester) async {
      int activePage = 1;

      await tester.pumpWidget(
        _wrap(
          MagicDataTable<Map<String, Object>>(
            columns: _columns,
            rows: _rows,
            paginated: true,
            pageSize: 2,
            onPageChange: (next) => activePage = next,
          ),
        ),
      );

      expect(find.text('react-mui'), findsOneWidget);
      expect(find.text('ng-mat'), findsNothing);

      await tester.tap(find.text('2'));
      await tester.pump();

      expect(activePage, 2);
      expect(find.text('ng-mat'), findsOneWidget);
    });

    testWidgets('renders with zero RenderFlex overflow on 390x844 mobile viewport', (
      tester,
    ) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(
        _wrap(
          const MagicDataTable<Map<String, Object>>(
            caption: 'Mobile Coverage Table',
            columns: _columns,
            rows: _rows,
            searchable: true,
            selectable: true,
            expandable: true,
            paginated: true,
            pageSize: 3,
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(tester.takeException(), isNull);
      expect(find.text('Mobile Coverage Table'), findsOneWidget);
    });
  });
}
