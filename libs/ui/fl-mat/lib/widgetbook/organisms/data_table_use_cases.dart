/// Canonical 7-Category Widgetbook use-cases for [MagicDataTable].
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';

import '../../src/interfaces/atomic_interfaces.dart';
import '../../src/organisms/data_table/magic_data_table.dart';
import '../widgetbook_helpers.dart';

const List<MagicDataTableColumn<Map<String, Object>>> _sampleColumns =
    <MagicDataTableColumn<Map<String, Object>>>[
      MagicDataTableColumn<Map<String, Object>>(
        id: 'project',
        header: 'Project',
        accessorKey: 'project',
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

const List<Map<String, Object>> _sampleRows = <Map<String, Object>>[
  <String, Object>{
    'id': 'react-mui',
    'project': 'libs/ui/react-mui',
    'language': 'TypeScript',
    'coverage': 92,
  },
  <String, Object>{
    'id': 'ng-mat',
    'project': 'libs/ui/ng-mat',
    'language': 'TypeScript',
    'coverage': 89,
  },
  <String, Object>{
    'id': 'rn-paper',
    'project': 'libs/ui/rn-paper',
    'language': 'TypeScript',
    'coverage': 86,
  },
  <String, Object>{
    'id': 'fl-mat',
    'project': 'libs/ui/fl-mat',
    'language': 'Dart',
    'coverage': 84,
  },
];

Widget _frame(Widget child) {
  return SingleChildScrollView(
    padding: const EdgeInsets.all(16),
    child: child,
  );
}

/// Builds the Widgetbook component entry for [MagicDataTable].
WidgetbookComponent buildMagicDataTableComponent() {
  return WidgetbookComponent(
    name: 'MagicDataTable',
    isInitiallyExpanded: false,
    useCases: <WidgetbookUseCase>[
      WidgetbookUseCase(
        name: 'Default (Interactive)',
        builder: (context) {
          final caption = context.knobs.string(
            label: 'Caption',
            initialValue: 'Monorepo Coverage Matrix',
          );
          final searchable = context.knobs.boolean(
            label: 'Searchable',
            initialValue: true,
          );
          final paginated = context.knobs.boolean(
            label: 'Paginated',
            initialValue: true,
          );
          final selectable = context.knobs.boolean(
            label: 'Selectable',
            initialValue: false,
          );
          final expandable = context.knobs.boolean(
            label: 'Expandable',
            initialValue: true,
          );
          final dense = context.knobs.boolean(
            label: 'Dense',
            initialValue: false,
          );
          final disabled = context.knobs.boolean(
            label: 'Disabled',
            initialValue: false,
          );
          final loading = context.knobs.boolean(
            label: 'Loading',
            initialValue: false,
          );
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          return _frame(
            MagicDataTable<Map<String, Object>>(
              caption: caption,
              columns: _sampleColumns,
              rows: _sampleRows,
              searchable: searchable,
              paginated: paginated,
              pageSize: 3,
              selectable: selectable,
              expandable: expandable,
              dense: dense,
              disabled: disabled,
              loading: loading,
              color: color,
              size: size,
              expandedRowBuilder: (context, row, index) => Text(
                'Per-file breakdown for ${row['project']} (${row['coverage']}%)',
              ),
            ),
          );
        },
      ),
      WidgetbookUseCase(
        name: 'Variants (Selectable + Dense)',
        builder: (context) => _frame(
          const MagicDataTable<Map<String, Object>>(
            caption: 'Selectable Dense Table',
            columns: _sampleColumns,
            rows: _sampleRows,
            selectable: true,
            expandable: true,
            dense: true,
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Colors',
        builder: (context) => _frame(
          const MagicDataTable<Map<String, Object>>(
            caption: 'Secondary Small Table',
            columns: _sampleColumns,
            rows: _sampleRows,
            color: ColorIntent.secondary,
            size: AtomicSize.sm,
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading',
        builder: (context) => _frame(
          const MagicDataTable<Map<String, Object>>(
            caption: 'Loading & Disabled Table',
            columns: _sampleColumns,
            rows: _sampleRows,
            disabled: true,
            loading: true,
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Error & Empty State',
        builder: (context) => _frame(
          const MagicDataTable<Map<String, Object>>(
            caption: 'Empty Dataset',
            columns: _sampleColumns,
            rows: <Map<String, Object>>[],
            emptyMessage: 'No coverage records found.',
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Composition',
        builder: (context) => _frame(
          MagicDataTable<Map<String, Object>>(
            caption: 'Custom Cell Builder',
            columns: _sampleColumns,
            rows: _sampleRows,
            expandable: true,
            expandedRowKeys: const <String>['react-mui'],
            cellBuilder: (context, row, col, idx) => Text(
              col.id == 'coverage' ? '${row['coverage']}%' : '${row[col.id]}',
              style: TextStyle(
                fontWeight: col.id == 'coverage'
                    ? FontWeight.w700
                    : FontWeight.w400,
              ),
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme',
        builder: (context) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: _frame(
            const MagicDataTable<Map<String, Object>>(
              caption: 'Dark Theme Matrix',
              columns: _sampleColumns,
              rows: _sampleRows,
              selectable: true,
            ),
          ),
        ),
      ),
    ],
  );
}
