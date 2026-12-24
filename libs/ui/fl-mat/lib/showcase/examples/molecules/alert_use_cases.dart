/// Showcase 3.25 use cases for [MagicAlert].
library;

import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';

import '../../models.dart';

import '../../helpers.dart';

/// Builds the [ShowcaseEntry] catalog entry for [MagicAlert].
ShowcaseEntry buildMagicAlertComponent() {
  return ShowcaseEntry(
    name: 'MagicAlert',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Interactive Playground',
        builder: (context) {
          final title = 'System Status';
          final message =
              'All workspace targets passed lint, typecheck, and test gates.';
          final severity = AlertSeverity.info;
          final variant = AlertVariant.standard;
          final size = atomicSizeKnob(context);
          final hideIcon = showcaseInitialBool(false);
          final dismissible = showcaseInitialBool(true);
          final disabled = showcaseInitialBool(false);

          return _InteractiveAlertPreview(
            title: title,
            message: message,
            severity: severity,
            variant: variant,
            size: size,
            hideIcon: hideIcon,
            dismissible: dismissible,
            disabled: disabled,
          );
        },
      ),
      ShowcaseExample(
        name: 'Severity & Variant Matrix',
        builder: (context) => SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 560),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  for (final severity in AlertSeverity.values) ...<Widget>[
                    MagicAlert(
                      severity: severity,
                      variant: AlertVariant.standard,
                      title: '${severity.name.toUpperCase()} (Standard)',
                      message: 'Standard surface alert for ${severity.name}.',
                    ),
                    const SizedBox(height: 8),
                    MagicAlert(
                      severity: severity,
                      variant: AlertVariant.filled,
                      title: '${severity.name.toUpperCase()} (Filled)',
                      message:
                          'High-emphasis filled alert for ${severity.name}.',
                    ),
                    const SizedBox(height: 8),
                    MagicAlert(
                      severity: severity,
                      variant: AlertVariant.outlined,
                      title: '${severity.name.toUpperCase()} (Outlined)',
                      message: 'Outlined alert for ${severity.name}.',
                    ),
                    const SizedBox(height: 16),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Sizes & Color Intents',
        builder: (_) => const Center(
          child: SizedBox(
            width: 520,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicAlert(
                  size: AtomicSize.sm,
                  severity: AlertSeverity.info,
                  message: 'SM Info Alert',
                ),
                SizedBox(height: 8),
                MagicAlert(
                  size: AtomicSize.md,
                  severity: AlertSeverity.success,
                  message: 'MD Success Alert',
                ),
                SizedBox(height: 8),
                MagicAlert(
                  size: AtomicSize.lg,
                  severity: AlertSeverity.warning,
                  message: 'LG Warning Alert',
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading States',
        builder: (_) => const Center(
          child: SizedBox(
            width: 520,
            child: MagicAlert(
              severity: AlertSeverity.info,
              variant: AlertVariant.outlined,
              title: 'Syncing Workspace',
              message: 'Controls are disabled while indexing completes.',
              disabled: true,
              dismissible: false,
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Error & Edge Cases',
        builder: (_) => Center(
          child: SizedBox(
            width: 360,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                MagicAlert(
                  severity: AlertSeverity.error,
                  variant: AlertVariant.filled,
                  title: 'Fatal Validation Failure',
                  message: 'Multiple required fields failed schema validation.',
                  actionLabel: 'View Logs',
                  onAction: () {},
                ),
                const SizedBox(height: 12),
                const MagicAlert(
                  severity: AlertSeverity.warning,
                  hideIcon: true,
                  message: 'Icon-less compact message without a title.',
                ),
              ],
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Custom Slots & Icons',
        builder: (_) => Center(
          child: SizedBox(
            width: 520,
            child: MagicAlert(
              severity: AlertSeverity.success,
              title: 'Release Ready',
              message: 'All 31 polyglot components passed checks.',
              actionLabel: 'Publish',
              dismissible: true,
              onAction: () {},
              onDismiss: () {},
            ),
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Dark Theme Preview',
        builder: (_) => Center(
          child: darkThemePreview(
            const SizedBox(
              width: 520,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  MagicAlert(
                    severity: AlertSeverity.info,
                    title: 'Dark Standard',
                    message: 'Adapts container tokens for dark mode.',
                  ),
                  SizedBox(height: 12),
                  MagicAlert(
                    severity: AlertSeverity.warning,
                    variant: AlertVariant.filled,
                    title: 'Dark Filled',
                    message: 'Maintains WCAG contrast on dark surfaces.',
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    ],
  );
}

class _InteractiveAlertPreview extends StatefulWidget {
  const _InteractiveAlertPreview({
    required this.title,
    required this.message,
    required this.severity,
    required this.variant,
    required this.size,
    required this.hideIcon,
    required this.dismissible,
    required this.disabled,
  });

  final String title;
  final String message;
  final AlertSeverity severity;
  final AlertVariant variant;
  final AtomicSize size;
  final bool hideIcon;
  final bool dismissible;
  final bool disabled;

  @override
  State<_InteractiveAlertPreview> createState() =>
      _InteractiveAlertPreviewState();
}

class _InteractiveAlertPreviewState extends State<_InteractiveAlertPreview> {
  bool _visible = true;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 520),
        child: _visible
            ? MagicAlert(
                title: widget.title,
                message: widget.message,
                severity: widget.severity,
                variant: widget.variant,
                size: widget.size,
                hideIcon: widget.hideIcon,
                dismissible: widget.dismissible,
                disabled: widget.disabled,
                actionLabel: 'View Logs',
                onAction: () {},
                onDismiss: () => setState(() => _visible = false),
              )
            : MagicButton(
                label: 'Show Alert',
                variant: ButtonVariant.tonal,
                onPressed: () => setState(() => _visible = true),
              ),
      ),
    );
  }
}
