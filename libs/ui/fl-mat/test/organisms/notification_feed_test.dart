import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

const List<MagicNotificationItem> _sampleItems = <MagicNotificationItem>[
  MagicNotificationItem(
    id: 'n1',
    title: 'Posture Drift Detected',
    message: 'Left shoulder dropped 8 degrees.',
    timestamp: '2m ago',
    severity: AlertSeverity.warning,
    read: false,
    critical: true,
    category: 'Posture',
    avatarText: 'QF',
    actions: <MagicNotificationAction>[
      MagicNotificationAction(
        id: 'review',
        label: 'Review',
        variant: MagicNotificationActionVariant.filled,
        color: ColorIntent.primary,
      ),
    ],
  ),
  MagicNotificationItem(
    id: 'n2',
    title: 'Deployment Succeeded',
    message: 'v2.4.0 is live.',
    timestamp: '15m ago',
    severity: AlertSeverity.success,
    read: true,
    category: 'Deploy',
    icon: 'rocket_launch',
  ),
  MagicNotificationItem(
    id: 'n3',
    title: 'Quota Warning',
    message: '90% rate limit reached.',
    timestamp: '1h ago',
    severity: AlertSeverity.error,
    read: false,
    critical: false,
    disabled: true,
  ),
];

Widget _wrap(Widget child) {
  return MaterialApp(
    theme: MagicTheme.byPalette(MagicPaletteName.azureBlue),
    home: Scaffold(body: SingleChildScrollView(child: child)),
  );
}

void main() {
  group('MagicNotificationFeed', () {
    testWidgets('renders notifications, actions, and fires read/dismiss/clear callbacks', (
      WidgetTester tester,
    ) async {
      String? actionId;
      String? readId;
      String? dismissedId;
      var markAllCount = 0;
      var clearAllCount = 0;

      await tester.pumpWidget(
        _wrap(
          MagicNotificationFeed(
            testId: 'feed',
            items: _sampleItems,
            showMarkAllRead: true,
            showClearAll: true,
            onActionClick: (_, action) => actionId = action.id,
            onMarkRead: (id, _) => readId = id,
            onDismiss: (id) => dismissedId = id,
            onMarkAllRead: () => markAllCount++,
            onClearAll: () => clearAllCount++,
          ),
        ),
      );

      expect(find.text('Notifications'), findsOneWidget);
      expect(find.text('Posture Drift Detected'), findsOneWidget);
      expect(find.text('Posture'), findsOneWidget);

      await tester.tap(find.byKey(const ValueKey<String>('feed-action-n1-review')));
      await tester.pumpAndSettle();
      expect(actionId, 'review');

      await tester.tap(find.byKey(const ValueKey<String>('feed-toggle-read-n1')));
      await tester.pumpAndSettle();
      expect(readId, 'n1');

      await tester.tap(find.byKey(const ValueKey<String>('feed-dismiss-n2')));
      await tester.pumpAndSettle();
      expect(dismissedId, 'n2');

      await tester.tap(find.byKey(const ValueKey<String>('feed-mark-all-read')));
      await tester.pumpAndSettle();
      expect(markAllCount, 1);

      await tester.tap(find.byKey(const ValueKey<String>('feed-clear-all')));
      await tester.pumpAndSettle();
      expect(clearAllCount, 1);
    });

    testWidgets('filters by critical and renders empty and filtered-empty states', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        _wrap(
          const MagicNotificationFeed(
            testId: 'feed-crit',
            items: _sampleItems,
            activeFilter: MagicNotificationFilter.critical,
          ),
        ),
      );

      expect(find.text('Posture Drift Detected'), findsOneWidget);
      expect(find.text('Quota Warning'), findsNothing);

      await tester.pumpWidget(
        _wrap(
          const MagicNotificationFeed(
            testId: 'feed-empty',
            items: <MagicNotificationItem>[],
            emptyMessage: 'Inbox zero!',
          ),
        ),
      );
      expect(find.text('Inbox zero!'), findsOneWidget);

      await tester.pumpWidget(
        _wrap(
          MagicNotificationFeed(
            testId: 'feed-filtered-empty',
            items: <MagicNotificationItem>[_sampleItems[1]],
            activeFilter: MagicNotificationFilter.critical,
            emptyFilterMessage: 'No critical alerts.',
          ),
        ),
      );
      expect(find.text('No critical alerts.'), findsOneWidget);
    });
  });
}
