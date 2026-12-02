/// Material 3 [MagicAuthForm] Atomic Design organism widget.
library;

import 'package:flutter/material.dart';

import '../../atoms/button/magic_button.dart';
import '../../atoms/check_box/magic_check_box.dart';
import '../../atoms/progress_indicator/magic_progress_indicator.dart';
import '../../atoms/text_input/magic_text_input.dart';
import '../../core/magic_icon.dart';
import '../../interfaces/atomic_interfaces.dart';
import '../../molecules/alert/magic_alert.dart';
import '../../molecules/card/magic_card.dart';
import '../../molecules/form_field/magic_form_field.dart';
import '../../molecules/tabs/magic_tabs.dart';
import '../../theme/magic_theme.dart';

/// Material 3 authentication organism supporting Sign-In, Sign-Up, Forgot
/// Password, OAuth providers, validation alerts, and password visibility toggle.
///
/// Mirrors `AuthFormOrganismProps` from `@mono-magic/atomic-design-interfaces`.
class MagicAuthForm extends StatefulWidget {
  /// Creates a [MagicAuthForm].
  const MagicAuthForm({
    super.key,
    this.id,
    this.testId,
    this.ariaLabel = 'Authentication form',
    this.mode,
    this.defaultMode = MagicAuthFormMode.signIn,
    this.availableModes = const <MagicAuthFormMode>[
      MagicAuthFormMode.signIn,
      MagicAuthFormMode.signUp,
      MagicAuthFormMode.forgotPassword,
    ],
    this.title,
    this.subtitle,
    this.logo,
    this.logoName,
    this.values,
    this.errors,
    this.statusMessage,
    this.statusSeverity = AlertSeverity.info,
    this.oauthProviders = const <MagicAuthOAuthProvider>[],
    this.showRememberMe = true,
    this.showTermsCheckbox = true,
    this.showPasswordToggle = true,
    this.submitLabel,
    this.termsLabel = 'I agree to the Terms of Service and Privacy Policy',
    this.elevated = true,
    this.color = ColorIntent.primary,
    this.size = AtomicSize.md,
    this.disabled = false,
    this.loading = false,
    this.readOnly = false,
    this.onModeChange,
    this.onValuesChange,
    this.onSubmit,
    this.onOAuthClick,
    this.onForgotPasswordClick,
    this.footerSlot,
  });

  /// Optional logical identifier.
  final String? id;

  /// Optional test key mapped to `ValueKey<String>`.
  final String? testId;

  /// Accessible screen-reader label for the form.
  final String ariaLabel;

  /// Controlled active authentication mode.
  final MagicAuthFormMode? mode;

  /// Initial authentication mode when uncontrolled.
  final MagicAuthFormMode defaultMode;

  /// Modes rendered in the integrated [MagicTabs] mode switcher.
  final List<MagicAuthFormMode> availableModes;

  /// Optional custom card heading.
  final String? title;

  /// Optional supporting subtitle.
  final String? subtitle;

  /// Optional custom brand logo widget.
  final Widget? logo;

  /// Optional Material icon name for the brand logo.
  final String? logoName;

  /// Controlled form field values.
  final MagicAuthFormValues? values;

  /// Field-level and top-level (`form`) validation errors.
  final MagicAuthFormErrors? errors;

  /// Optional status alert message.
  final String? statusMessage;

  /// Semantic severity for [statusMessage].
  final AlertSeverity statusSeverity;

  /// Optional OAuth/social provider buttons.
  final List<MagicAuthOAuthProvider> oauthProviders;

  /// Renders the "Remember me" checkbox in sign-in mode when true.
  final bool showRememberMe;

  /// Renders the terms acceptance checkbox in sign-up mode when true.
  final bool showTermsCheckbox;

  /// Renders show/hide password toggle buttons when true.
  final bool showPasswordToggle;

  /// Optional custom label for the submit button.
  final String? submitLabel;

  /// Custom label for the terms acceptance checkbox.
  final String termsLabel;

  /// Applies raised card elevation when true.
  final bool elevated;

  /// Semantic color intent for primary actions and accents.
  final ColorIntent color;

  /// Standardized component density/size preset.
  final AtomicSize size;

  /// Disables all inputs and buttons when true.
  final bool disabled;

  /// Displays loading indicator and prevents duplicate submission when true.
  final bool loading;

  /// Prevents editing field values while keeping them readable when true.
  final bool readOnly;

  /// Callback fired when the active mode changes.
  final ValueChanged<MagicAuthFormMode>? onModeChange;

  /// Callback fired whenever form values change.
  final ValueChanged<MagicAuthFormValues>? onValuesChange;

  /// Callback fired when the form is submitted.
  final void Function(MagicAuthFormValues values, MagicAuthFormMode mode)?
  onSubmit;

  /// Callback fired when an enabled OAuth provider button is pressed.
  final ValueChanged<MagicAuthOAuthProvider>? onOAuthClick;

  /// Callback fired when "Forgot password?" is pressed.
  final VoidCallback? onForgotPasswordClick;

  /// Optional custom footer widget rendered beneath the form.
  final Widget? footerSlot;

  @override
  State<MagicAuthForm> createState() => _MagicAuthFormState();
}

class _MagicAuthFormState extends State<MagicAuthForm> {
  late MagicAuthFormMode _internalMode;
  late MagicAuthFormValues _internalValues;
  bool _showPassword = false;
  bool _showConfirmPassword = false;

  @override
  void initState() {
    super.initState();
    _internalMode = widget.mode ?? widget.defaultMode;
    _internalValues = widget.values ?? const MagicAuthFormValues();
  }

  MagicAuthFormMode get _currentMode => widget.mode ?? _internalMode;
  MagicAuthFormValues get _currentValues => widget.values ?? _internalValues;
  bool get _isFormDisabled => widget.disabled || widget.loading;

  String _modeId(MagicAuthFormMode mode) => switch (mode) {
    MagicAuthFormMode.signIn => 'sign-in',
    MagicAuthFormMode.signUp => 'sign-up',
    MagicAuthFormMode.forgotPassword => 'forgot-password',
  };

  MagicAuthFormMode _modeFromId(String id) => switch (id) {
    'sign-up' => MagicAuthFormMode.signUp,
    'forgot-password' => MagicAuthFormMode.forgotPassword,
    _ => MagicAuthFormMode.signIn,
  };

  String _modeLabel(MagicAuthFormMode mode) => switch (mode) {
    MagicAuthFormMode.signIn => 'Sign In',
    MagicAuthFormMode.signUp => 'Sign Up',
    MagicAuthFormMode.forgotPassword => 'Reset Password',
  };

  String _defaultTitle(MagicAuthFormMode mode) => switch (mode) {
    MagicAuthFormMode.signIn => 'Welcome back',
    MagicAuthFormMode.signUp => 'Create your account',
    MagicAuthFormMode.forgotPassword => 'Reset your password',
  };

  String _defaultSubmitLabel(MagicAuthFormMode mode) => switch (mode) {
    MagicAuthFormMode.signIn => 'Sign In',
    MagicAuthFormMode.signUp => 'Create Account',
    MagicAuthFormMode.forgotPassword => 'Send Reset Link',
  };

  void _setMode(MagicAuthFormMode next) {
    if (_isFormDisabled) return;
    if (widget.mode == null) {
      setState(() => _internalMode = next);
    }
    widget.onModeChange?.call(next);
  }

  void _updateValues(MagicAuthFormValues next) {
    if (_isFormDisabled || widget.readOnly) return;
    if (widget.values == null) {
      setState(() => _internalValues = next);
    }
    widget.onValuesChange?.call(next);
  }

  void _handleSubmit() {
    if (_isFormDisabled || widget.readOnly) return;
    widget.onSubmit?.call(_currentValues, _currentMode);
  }

  void _handleForgotPassword() {
    if (_isFormDisabled) return;
    if (widget.onForgotPasswordClick != null) {
      widget.onForgotPasswordClick!();
    } else if (widget.availableModes.contains(
      MagicAuthFormMode.forgotPassword,
    )) {
      _setMode(MagicAuthFormMode.forgotPassword);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final intent = MagicTheme.resolveIntent(context, widget.color);
    final mode = _currentMode;
    final vals = _currentValues;

    return Semantics(
      label: widget.ariaLabel,
      container: true,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 440),
        child: MagicCard(
          id: widget.id,
          testId: widget.testId,
          ariaLabel: widget.ariaLabel,
          appearance: widget.elevated
              ? CardAppearance.raised
              : CardAppearance.outlined,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              if (widget.loading) ...<Widget>[
                MagicProgressIndicator(
                  type: ProgressIndicatorType.bar,
                  mode: ProgressIndicatorMode.indeterminate,
                  color: widget.color,
                  size: AtomicSize.xs,
                ),
                const SizedBox(height: 12),
              ],
              if (widget.logo != null)
                Center(child: widget.logo!)
              else if (widget.logoName != null)
                Center(
                  child: MagicIcon(
                    iconName: widget.logoName,
                    size: 28,
                    color: intent.main,
                  ),
                ),
              const SizedBox(height: 6),
              Text(
                widget.title ?? _defaultTitle(mode),
                textAlign: TextAlign.center,
                style: theme.textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
              if (widget.subtitle != null) ...<Widget>[
                const SizedBox(height: 4),
                Text(
                  widget.subtitle!,
                  textAlign: TextAlign.center,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
              if (widget.availableModes.length > 1) ...<Widget>[
                const SizedBox(height: 14),
                MagicTabs(
                  items: widget.availableModes
                      .map(
                        (m) => TabItem(
                          id: _modeId(m),
                          label: _modeLabel(m),
                          disabled: _isFormDisabled,
                        ),
                      )
                      .toList(),
                  activeTabId: _modeId(mode),
                  color: widget.color,
                  size: widget.size,
                  variant: TabsVariant.primary,
                  onTabChange: (tab) => _setMode(_modeFromId(tab.id)),
                ),
              ],
              if (widget.errors?.form != null) ...<Widget>[
                const SizedBox(height: 12),
                MagicAlert(
                  severity: AlertSeverity.error,
                  message: widget.errors!.form!,
                  testId: widget.testId != null
                      ? '${widget.testId}-form-error'
                      : null,
                ),
              ],
              if (widget.statusMessage != null) ...<Widget>[
                const SizedBox(height: 12),
                MagicAlert(
                  severity: widget.statusSeverity,
                  message: widget.statusMessage!,
                  testId: widget.testId != null
                      ? '${widget.testId}-status-alert'
                      : null,
                ),
              ],
              const SizedBox(height: 16),
              if (mode == MagicAuthFormMode.signUp) ...<Widget>[
                MagicFormField(
                  label: 'Full Name',
                  requiredField: true,
                  disabled: _isFormDisabled,
                  errorText: widget.errors?.fullName,
                  prefix: const MagicIcon(iconName: 'person', size: 18),
                  child: MagicTextInput(
                    type: TextInputTypeKind.text,
                    placeholder: 'Ada Lovelace',
                    value: vals.fullName ?? '',
                    readOnly: widget.readOnly,
                    disabled: _isFormDisabled,
                    size: widget.size,
                    invalid: widget.errors?.fullName != null,
                    testId: widget.testId != null
                        ? '${widget.testId}-full-name'
                        : null,
                    onChanged: (v) => _updateValues(vals.copyWith(fullName: v)),
                  ),
                ),
                const SizedBox(height: 12),
              ],
              MagicFormField(
                label: 'Email',
                requiredField: true,
                disabled: _isFormDisabled,
                errorText: widget.errors?.email,
                prefix: const MagicIcon(iconName: 'mail', size: 18),
                child: MagicTextInput(
                  type: TextInputTypeKind.email,
                  placeholder: 'you@example.com',
                  value: vals.email,
                  readOnly: widget.readOnly,
                  disabled: _isFormDisabled,
                  size: widget.size,
                  invalid: widget.errors?.email != null,
                  testId: widget.testId != null
                      ? '${widget.testId}-email'
                      : null,
                  onChanged: (v) => _updateValues(vals.copyWith(email: v)),
                ),
              ),
              if (mode != MagicAuthFormMode.forgotPassword) ...<Widget>[
                const SizedBox(height: 12),
                MagicFormField(
                  label: 'Password',
                  requiredField: true,
                  disabled: _isFormDisabled,
                  errorText: widget.errors?.password,
                  prefix: const MagicIcon(iconName: 'lock', size: 18),
                  suffix: widget.showPasswordToggle
                      ? MagicButton(
                          kind: ButtonKind.icon,
                          variant: ButtonVariant.text,
                          color: ColorIntent.neutral,
                          size: AtomicSize.xs,
                          label: _showPassword
                              ? 'Hide password'
                              : 'Show password',
                          leadingIconName: _showPassword
                              ? 'visibility_off'
                              : 'visibility',
                          ariaLabel: _showPassword
                              ? 'Hide password'
                              : 'Show password',
                          disabled: _isFormDisabled,
                          testId: widget.testId != null
                              ? '${widget.testId}-password-toggle'
                              : null,
                          onPressed: () =>
                              setState(() => _showPassword = !_showPassword),
                        )
                      : null,
                  child: MagicTextInput(
                    type: _showPassword
                        ? TextInputTypeKind.text
                        : TextInputTypeKind.password,
                    placeholder: 'Enter password',
                    value: vals.password ?? '',
                    readOnly: widget.readOnly,
                    disabled: _isFormDisabled,
                    size: widget.size,
                    invalid: widget.errors?.password != null,
                    testId: widget.testId != null
                        ? '${widget.testId}-password'
                        : null,
                    onChanged: (v) => _updateValues(vals.copyWith(password: v)),
                  ),
                ),
              ],
              if (mode == MagicAuthFormMode.signUp) ...<Widget>[
                const SizedBox(height: 12),
                MagicFormField(
                  label: 'Confirm Password',
                  requiredField: true,
                  disabled: _isFormDisabled,
                  errorText: widget.errors?.confirmPassword,
                  prefix: const MagicIcon(iconName: 'lock_reset', size: 18),
                  suffix: widget.showPasswordToggle
                      ? MagicButton(
                          kind: ButtonKind.icon,
                          variant: ButtonVariant.text,
                          color: ColorIntent.neutral,
                          size: AtomicSize.xs,
                          label: _showConfirmPassword
                              ? 'Hide confirm password'
                              : 'Show confirm password',
                          leadingIconName: _showConfirmPassword
                              ? 'visibility_off'
                              : 'visibility',
                          ariaLabel: _showConfirmPassword
                              ? 'Hide confirm password'
                              : 'Show confirm password',
                          disabled: _isFormDisabled,
                          onPressed: () => setState(
                            () => _showConfirmPassword = !_showConfirmPassword,
                          ),
                        )
                      : null,
                  child: MagicTextInput(
                    type: _showConfirmPassword
                        ? TextInputTypeKind.text
                        : TextInputTypeKind.password,
                    placeholder: 'Confirm password',
                    value: vals.confirmPassword ?? '',
                    readOnly: widget.readOnly,
                    disabled: _isFormDisabled,
                    size: widget.size,
                    invalid: widget.errors?.confirmPassword != null,
                    testId: widget.testId != null
                        ? '${widget.testId}-confirm-password'
                        : null,
                    onChanged: (v) =>
                        _updateValues(vals.copyWith(confirmPassword: v)),
                  ),
                ),
              ],
              if (mode == MagicAuthFormMode.signIn) ...<Widget>[
                const SizedBox(height: 8),
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  children: <Widget>[
                    if (widget.showRememberMe)
                      MagicCheckBox(
                        label: 'Remember me',
                        checked: vals.rememberMe,
                        disabled: _isFormDisabled || widget.readOnly,
                        color: widget.color,
                        size: widget.size,
                        onChanged: (v) =>
                            _updateValues(vals.copyWith(rememberMe: v)),
                      ),
                    MagicButton(
                      variant: ButtonVariant.text,
                      color: widget.color,
                      size: AtomicSize.sm,
                      label: 'Forgot password?',
                      disabled: _isFormDisabled,
                      testId: widget.testId != null
                          ? '${widget.testId}-forgot-link'
                          : null,
                      onPressed: _handleForgotPassword,
                    ),
                  ],
                ),
              ],
              if (mode == MagicAuthFormMode.signUp &&
                  widget.showTermsCheckbox) ...<Widget>[
                const SizedBox(height: 8),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.center,
                  children: <Widget>[
                    MagicCheckBox(
                      checked: vals.acceptTerms,
                      disabled: _isFormDisabled || widget.readOnly,
                      color: widget.color,
                      size: widget.size,
                      onChanged: (v) =>
                          _updateValues(vals.copyWith(acceptTerms: v)),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: (_isFormDisabled || widget.readOnly)
                            ? null
                            : () => _updateValues(
                                vals.copyWith(acceptTerms: !vals.acceptTerms),
                              ),
                        child: Text(
                          widget.termsLabel,
                          style: theme.textTheme.bodyMedium,
                        ),
                      ),
                    ),
                  ],
                ),
                if (widget.errors?.acceptTerms != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 4),
                    child: Text(
                      widget.errors!.acceptTerms!,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.error,
                      ),
                    ),
                  ),
              ],
              const SizedBox(height: 16),
              MagicButton(
                variant: ButtonVariant.filled,
                color: widget.color,
                size: widget.size,
                fullWidth: true,
                label: widget.submitLabel ?? _defaultSubmitLabel(mode),
                disabled: _isFormDisabled || widget.readOnly,
                loading: widget.loading,
                testId: widget.testId != null
                    ? '${widget.testId}-submit'
                    : null,
                onPressed: _handleSubmit,
              ),
              if (widget.oauthProviders.isNotEmpty &&
                  mode != MagicAuthFormMode.forgotPassword) ...<Widget>[
                const SizedBox(height: 16),
                Row(
                  children: <Widget>[
                    const Expanded(child: Divider()),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 8),
                      child: Text(
                        'Or continue with',
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ),
                    const Expanded(child: Divider()),
                  ],
                ),
                const SizedBox(height: 10),
                ...widget.oauthProviders.map(
                  (provider) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: MagicButton(
                      variant: ButtonVariant.outlined,
                      color: ColorIntent.neutral,
                      size: widget.size,
                      fullWidth: true,
                      label: provider.label,
                      leadingIconName: provider.icon ?? 'login',
                      disabled: _isFormDisabled || provider.disabled,
                      testId: widget.testId != null
                          ? '${widget.testId}-oauth-${provider.id}'
                          : null,
                      onPressed: () {
                        if (!_isFormDisabled && !provider.disabled) {
                          widget.onOAuthClick?.call(provider);
                        }
                      },
                    ),
                  ),
                ),
              ],
              if (widget.footerSlot != null) ...<Widget>[
                const SizedBox(height: 12),
                widget.footerSlot!,
              ],
            ],
          ),
        ),
      ),
    );
  }
}
