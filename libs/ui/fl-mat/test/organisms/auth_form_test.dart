import 'package:fl_mat/fl_mat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

const List<MagicAuthOAuthProvider> _oauthProviders = <MagicAuthOAuthProvider>[
  MagicAuthOAuthProvider(id: 'google', label: 'Continue with Google'),
  MagicAuthOAuthProvider(
    id: 'apple',
    label: 'Continue with Apple',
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
  group('MagicAuthForm', () {
    testWidgets('renders sign-in mode and submits values', (
      WidgetTester tester,
    ) async {
      MagicAuthFormValues? submittedValues;
      MagicAuthFormMode? submittedMode;

      await tester.pumpWidget(
        _wrap(
          MagicAuthForm(
            testId: 'auth',
            logoName: 'lock',
            subtitle: 'Sign in to continue',
            values: const MagicAuthFormValues(
              email: 'ada@example.com',
              password: 'secret',
            ),
            onSubmit: (values, mode) {
              submittedValues = values;
              submittedMode = mode;
            },
          ),
        ),
      );

      expect(find.text('Welcome back'), findsOneWidget);
      await tester.tap(find.byKey(const ValueKey<String>('auth-submit')));
      await tester.pumpAndSettle();

      expect(submittedValues?.email, 'ada@example.com');
      expect(submittedMode, MagicAuthFormMode.signIn);
    });

    testWidgets('renders sign-up errors, status alert, OAuth, and forgot-password', (
      WidgetTester tester,
    ) async {
      MagicAuthOAuthProvider? clickedProvider;
      var forgotCount = 0;

      await tester.pumpWidget(
        _wrap(
          MagicAuthForm(
            testId: 'auth',
            defaultMode: MagicAuthFormMode.signUp,
            errors: const MagicAuthFormErrors(
              form: 'Invalid credentials',
              email: 'Email required',
              fullName: 'Name required',
              password: 'Too short',
              confirmPassword: 'Mismatch',
              acceptTerms: 'Accept terms',
            ),
            statusMessage: 'Verification sent.',
            statusSeverity: AlertSeverity.success,
            oauthProviders: _oauthProviders,
            onOAuthClick: (p) => clickedProvider = p,
            onForgotPasswordClick: () => forgotCount++,
          ),
        ),
      );

      expect(find.text('Invalid credentials'), findsOneWidget);
      expect(find.text('Verification sent.'), findsOneWidget);
      expect(find.text('Accept terms'), findsOneWidget);

      final oauthBtn = find.byKey(const ValueKey<String>('auth-oauth-google'));
      await tester.ensureVisible(oauthBtn);
      await tester.tap(oauthBtn);
      await tester.pumpAndSettle();
      expect(clickedProvider?.id, 'google');

      final signInTab = find.text('Sign In');
      await tester.ensureVisible(signInTab);
      await tester.tap(signInTab);
      await tester.pumpAndSettle();
      final forgotBtn = find.byKey(const ValueKey<String>('auth-forgot-link'));
      await tester.ensureVisible(forgotBtn);
      await tester.tap(forgotBtn);
      await tester.pumpAndSettle();
      expect(forgotCount, 1);
    });

    testWidgets('blocks submission when loading or readOnly', (
      WidgetTester tester,
    ) async {
      var submitCount = 0;
      await tester.pumpWidget(
        _wrap(
          MagicAuthForm(
            testId: 'auth-ro',
            readOnly: true,
            loading: true,
            footerSlot: const Text('Need help?'),
            onSubmit: (_, _) => submitCount++,
          ),
        ),
      );

      expect(find.text('Need help?'), findsOneWidget);
      await tester.tap(
        find.byKey(const ValueKey<String>('auth-ro-submit')),
        warnIfMissed: false,
      );
      await tester.pump();
      expect(submitCount, 0);
    });
  });
}
