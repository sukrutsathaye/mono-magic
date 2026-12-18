/// Canonical 7-Category showcase use-cases for [MagicAuthForm].
library;

import 'package:flutter/material.dart';

import '../../models.dart';

import '../../../src/interfaces/atomic_interfaces.dart';
import '../../../src/organisms/auth_form/magic_auth_form.dart';
import '../../helpers.dart';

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
ShowcaseEntry buildMagicAuthFormComponent() {
  return ShowcaseEntry(
    name: 'MagicAuthForm',
    isInitiallyExpanded: false,
    useCases: <ShowcaseExample>[
      ShowcaseExample(
        name: 'Default (Interactive)',
        builder: (context) {
          final title = 'Welcome back';
          final subtitle = 'Sign in to your Mono-Magic workspace';
          final elevated = showcaseInitialBool(true);
          final showRememberMe = showcaseInitialBool(true);
          final disabled = showcaseInitialBool(false);
          final loading = showcaseInitialBool(false);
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
      ShowcaseExample(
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
      ShowcaseExample(
        name: 'Sizes & Colors',
        builder: (context) => _frame(
          const MagicAuthForm(
            title: 'Secondary Compact Auth',
            color: ColorIntent.secondary,
            size: AtomicSize.sm,
          ),
        ),
      ),
      ShowcaseExample(
        name: 'Disabled & Loading',
        builder: (context) => _frame(
          const MagicAuthForm(
            title: 'Signing In...',
            disabled: true,
            loading: true,
          ),
        ),
      ),
      ShowcaseExample(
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
      ShowcaseExample(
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
      ShowcaseExample(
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
