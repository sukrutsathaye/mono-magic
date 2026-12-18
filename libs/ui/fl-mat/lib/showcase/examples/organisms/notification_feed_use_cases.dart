/// Canonical 7-Category showcase use-cases for [MagicNotificationFeed].
library;

import 'package:flutter/material.dart';

import '../../models.dart';

import '../../../src/interfaces/atomic_interfaces.dart';
import '../../../src/organisms/notification_feed/magic_notification_feed.dart';
import '../../helpers.dart';

const List<MagicNotificationItem> _sampleNotifications =
    <MagicNotificationItem>[
      MagicNotificationItem(
        id: 'n1',
        title: 'Production Deployment Failed',
        message: 'api-gateway rollout halted on canary health check.',
        timestamp: '2m ago',
        severity: AlertSeverity.error,
        critical: true,
        category: 'Deploy',
        icon: 'error',
        actions: <MagicNotificationAction>[
          MagicNotificationAction(
            id: 'rollback',
            label: 'Rollback',
            variant: MagicNotificationActionVariant.filled,
            color: ColorIntent.error,
          ),
          MagicNotificationAction(id: 'logs', label: 'View Logs'),
        ],
      ),
      MagicNotificationItem(
        id: 'n2',
        title: 'PR #232 Approved',
        message: 'svelte-tw Phase 2B core organisms merged cleanly.',
        timestamp: '14m ago',
        severity: AlertSeverity.success,
        category: 'CI',
        avatarText: 'SS',
      ),
      MagicNotificationItem(
        id: 'n3',
        title: 'Weekly Coverage Report',
        message: 'All 6 UI libraries exceed 85% line coverage.',
        timestamp: '1h ago',
        read: true,
        category: 'Quality',
        icon: 'info',
      ),
    ];

Widget _frame(Widget child) {
  return SingleChildScrollView(
    padding: const EdgeInsets.all(16),
    child: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 560),
        child: child,
      ),
    ),
  );
}

/// Builds the Widgetbook component entry for [MagicNotificationFeed].
ShowcaseEntry buildMagicNotificationFeedComponent() {
  return ShowcaseEntry(
    name: 'MagicNotificationFeed',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Default (Interactive)',
        builder: (context) {
          final title = 'Notifications';
          final showFilters = showcaseInitialBool(true);
          final showMarkAllRead = showcaseInitialBool(true);
          final showClearAll = showcaseInitialBool(true);
          final dense = showcaseInitialBool(false);
          final disabled = showcaseInitialBool(false);
          final loading = showcaseInitialBool(false);
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          return _frame(
            MagicNotificationFeed(
              title: title,
              items: _sampleNotifications,
              showFilters: showFilters,
              showMarkAllRead: showMarkAllRead,
              showClearAll: showClearAll,
              dense: dense,
              disabled: disabled,
              loading: loading,
              color: color,
              size: size,
            ),
          );
        },
      ),
      ShowcaseExample(
        name: 'Variants (Critical Filter & Dense)',
        builder: (context) => _frame(
          const MagicNotificationFeed(
            title: 'Critical Incident Stream',
            items: _sampleNotifications,
            defaultFilter: MagicNotificationFilter.critical,
            dense: true,
            elevated: false,
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Sizes & Colors',
        builder: (context) => _frame(
          const MagicNotificationFeed(
            title: 'Compact Secondary Feed',
            items: _sampleNotifications,
            color: ColorIntent.secondary,
            size: AtomicSize.sm,
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading',
        builder: (context) => _frame(
          const MagicNotificationFeed(
            title: 'Refreshing Feed...',
            items: _sampleNotifications,
            disabled: true,
            loading: true,
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Empty States',
        builder: (context) => _frame(
          const MagicNotificationFeed(
            title: 'Inbox Zero',
            items: <MagicNotificationItem>[],
            emptyMessage: 'All caught up! No pending notifications.',
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Composition',
        builder: (context) => _frame(
          const MagicNotificationFeed(
            title: 'Custom Empty Slot',
            items: <MagicNotificationItem>[],
            headerActionsSlot: Icon(Icons.tune),
            emptySlot: Padding(
              padding: EdgeInsets.all(16),
              child: Text('Custom empty state widget'),
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme',
        builder: (context) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: _frame(
            const MagicNotificationFeed(
              title: 'Dark Theme Feed',
              items: _sampleNotifications,
              showClearAll: true,
            ),
          ),
        ),
      ),
    ],
  );
}
