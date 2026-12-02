/// Material 3 [MagicNotificationFeed] Atomic Design widget (organisms).
library;

import 'package:flutter/material.dart';

/// Renders a Material 3 [MagicNotificationFeed] widget with Semantics accessibility.
class MagicNotificationFeed extends StatelessWidget {
  /// Creates a [MagicNotificationFeed].
  const MagicNotificationFeed({
    super.key,
    this.label = 'MagicNotificationFeed',
    this.semanticsLabel,
    this.testId,
    this.disabled = false,
    this.loading = false,
    this.child,
  });

  /// Primary visible text fallback when [child] is omitted.
  final String label;

  /// Explicit screen-reader label override.
  final String? semanticsLabel;

  /// Optional test automation identifier.
  final String? testId;

  /// Disables interactive activation when true.
  final bool disabled;

  /// Displays an inline progress indicator when true.
  final bool loading;

  /// Optional custom child widget.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      identifier: testId,
      label: semanticsLabel ?? label,
      enabled: !disabled,
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: loading
              ? const SizedBox(
                  width: 16,
                  height: 16,
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              : (child ?? Text(label)),
        ),
      ),
    );
  }
}
