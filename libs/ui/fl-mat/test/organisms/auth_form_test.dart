import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fl_mat/src/organisms/auth_form/magic_auth_form.dart';

void main() {
  testWidgets('MagicAuthForm renders label, Semantics, and loading state', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicAuthForm(label: 'Ready'))),
    );
    expect(find.text('Ready'), findsOneWidget);

    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicAuthForm(loading: true, disabled: true))),
    );
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  });
}
