/// Canonical 7-Category Widgetbook use-cases for [MagicAuthForm].
library;

import 'package:flutter/material.dart';
import 'package:widgetbook/widgetbook.dart';

import '../../src/interfaces/atomic_interfaces.dart';
import '../../src/organisms/auth_form/magic_auth_form.dart';
import '../widgetbook_helpers.dart';

const List<MagicAuthOAuthProvider> _sampleProviders = <MagicAuthOAuthProvider>[
  MagicAuthOAuthProvider(id: 'google', label: 'Continue with Google'),
  MagicAuthOAuthProvider(id: 'github', label: 'Continue with GitHub'),
];

Widget _frame(Widget child) {
  return SingleChildScrollView(
    padding: const EdgeInsets.all(16),
    child: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 440),
        child: child,
      ),
    ),
  );
}

/// Builds the Widgetbook component entry for [MagicAuthForm].
WidgetbookComponent buildMagicAuthFormComponent() {
  return WidgetbookComponent(
    name: 'MagicAuthForm',
    isInitiallyExpanded: false,
    useCases: <WidgetbookUseCase>[
      WidgetbookUseCase(
        name: 'Default (Interactive)',
        builder: (context) {
          final title = context.knobs.string(
            label: 'Title',
            initialValue: 'Welcome back',
          );
          final subtitle = context.knobs.string(
            label: 'Subtitle',
            initialValue: 'Sign in to your Mono-Magic workspace',
          );
          final elevated = context.knobs.boolean(
            label: 'Elevated',
            initialValue: true,
          );
          final showRememberMe = context.knobs.boolean(
            label: 'Show Remember Me',
            initialValue: true,
          );
          final disabled = context.knobs.boolean(
            label: 'Disabled',
            initialValue: false,
          );
          final loading = context.knobs.boolean(
            label: 'Loading',
            initialValue: false,
          );
          final color = colorIntentKnob(context);
          final size = atomicSizeKnob(context);
          return _frame(
            MagicAuthForm(
              title: title,
              subtitle: subtitle,
              logoName: 'lock',
              oauthProviders: _sampleProviders,
              elevated: elevated,
              showRememberMe: showRememberMe,
              disabled: disabled,
              loading: loading,
              color: color,
              size: size,
            ),
          );
        },
      ),
      WidgetbookUseCase(
        name: 'Variants (Sign-Up & Forgot Password)',
        builder: (context) => _frame(
          const Column(
            children: <Widget>[
              MagicAuthForm(
                defaultMode: MagicAuthFormMode.signUp,
                title: 'Create Account',
                oauthProviders: _sampleProviders,
              ),
              SizedBox(height: 16),
              MagicAuthForm(
                defaultMode: MagicAuthFormMode.forgotPassword,
                title: 'Reset Password',
                elevated: false,
              ),
            ],
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Sizes & Colors',
        builder: (context) => _frame(
          const MagicAuthForm(
            title: 'Secondary Compact Auth',
            color: ColorIntent.secondary,
            size: AtomicSize.sm,
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Disabled & Loading',
        builder: (context) => _frame(
          const MagicAuthForm(
            title: 'Signing In...',
            disabled: true,
            loading: true,
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Error & Validation States',
        builder: (context) => _frame(
          const MagicAuthForm(
            title: 'Sign In',
            statusMessage: 'Your session expired. Please sign in again.',
            statusSeverity: AlertSeverity.warning,
            errors: MagicAuthFormErrors(
              form: 'Invalid email or password.',
              email: 'Enter a valid work email address.',
              password: 'Password must be at least 8 characters.',
            ),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Custom Slots & Composition',
        builder: (context) => _frame(
          const MagicAuthForm(
            title: 'Enterprise SSO',
            logo: Icon(Icons.auto_awesome, size: 32),
            oauthProviders: _sampleProviders,
            footerSlot: Text('Protected by Hardware Security Keys (FIDO2)'),
          ),
        ),
      ),
      WidgetbookUseCase(
        name: 'Dark Theme',
        builder: (context) => Theme(
          data: ThemeData.dark(useMaterial3: true),
          child: _frame(
            const MagicAuthForm(
              title: 'Dark Mode Auth',
              subtitle: 'Material 3 Dark Surface',
              oauthProviders: _sampleProviders,
            ),
          ),
        ),
      ),
    ],
  );
}
