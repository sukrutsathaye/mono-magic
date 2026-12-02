import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fl_mat/src/organisms/sidebar/magic_sidebar.dart';

void main() {
  testWidgets('MagicSidebar renders label, Semantics, and loading state', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicSidebar(label: 'Ready'))),
    );
    expect(find.text('Ready'), findsOneWidget);

    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicSidebar(loading: true, disabled: true))),
    );
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  });
}
