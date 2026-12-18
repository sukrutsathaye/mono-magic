/// Canonical 7-Category showcase use-cases for [MagicDataTable].
library;

import 'package:flutter/material.dart';

import '../../models.dart';

import '../../../src/interfaces/atomic_interfaces.dart';
import '../../../src/organisms/data_table/magic_data_table.dart';
import '../../helpers.dart';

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
  return SingleChildScrollView(padding: const EdgeInsets.all(16), child: child);
}

/// Builds the Widgetbook component entry for [MagicDataTable].
ShowcaseEntry buildMagicDataTableComponent() {
  return ShowcaseEntry(
    name: 'MagicDataTable',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Default (Interactive)',
        builder: (context) {
          final caption = 'Monorepo Coverage Matrix';
          final searchable = showcaseInitialBool(true);
          final paginated = showcaseInitialBool(true);
          final selectable = showcaseInitialBool(false);
          final expandable = showcaseInitialBool(true);
          final dense = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);
          final loading = showcaseInitialBool(false);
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
      ShowcaseExample(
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
      ShowcaseExample(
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
      ShowcaseExample(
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
      ShowcaseExample(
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
      ShowcaseExample(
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
      ShowcaseExample(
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
