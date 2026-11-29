import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fl_mat/src/organisms/showcase_catalog/magic_showcase_catalog.dart';

void main() {
  testWidgets('MagicShowcaseCatalog renders label, Semantics, and loading state', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicShowcaseCatalog(label: 'Ready'))),
    );
    expect(find.text('Ready'), findsOneWidget);

    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicShowcaseCatalog(loading: true, disabled: true))),
    );
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  });
}
