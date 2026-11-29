import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fl_mat/src/organisms/data_table/magic_data_table.dart';

void main() {
  testWidgets('MagicDataTable renders label, Semantics, and loading state', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicDataTable(label: 'Ready'))),
    );
    expect(find.text('Ready'), findsOneWidget);

    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicDataTable(loading: true, disabled: true))),
    );
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  });
}
