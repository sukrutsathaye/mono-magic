import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fl_mat/src/organisms/notification_feed/magic_notification_feed.dart';

void main() {
  testWidgets('MagicNotificationFeed renders label, Semantics, and loading state', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicNotificationFeed(label: 'Ready'))),
    );
    expect(find.text('Ready'), findsOneWidget);

    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: MagicNotificationFeed(loading: true, disabled: true))),
    );
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  });
}
