import { useState, type ReactNode, type Ref } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Divider } from 'react-native-paper';
import type {
  AuthFormOrganismProps,
  MagicAuthFormErrors,
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
  TabItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButton } from '../../atoms/button/button';
import { MagicCheckBox } from '../../atoms/check-box/check-box';
import { MagicProgressIndicator } from '../../atoms/progress-indicator/progress-indicator';
import { MagicTextInput } from '../../atoms/text-input/text-input';
import { MagicIcon } from '../../core/icon';
import { useControllableState } from '../../core/use-controllable-state';
import { MagicAlert } from '../../molecules/alert/alert';
import { MagicCard } from '../../molecules/card/card';
import { MagicFormField } from '../../molecules/form-field/form-field';
import { MagicTabs } from '../../molecules/tabs/tabs';
import {
  resolveMagicPaperIntent,
  useMagicPaperColors,
} from '../../theme/paper-theme';

export type {
  MagicAuthFormErrors,
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
};

/**
 * Props for {@link MagicAuthForm} in `@mono-magic/rn-paper`, extending
 * {@link AuthFormOrganismProps} with React Native Paper ergonomics (`logo`,
 * `footerSlot`, `style`, and React 19 `ref`).
 */
export interface MagicAuthFormProps extends Omit<AuthFormOrganismProps, 'logo'> {
  /** Optional brand logo React node or Material Icons name rendered above the heading. */
  logo?: ReactNode;
  /** Optional custom footer React node rendered beneath the form. */
  footerSlot?: ReactNode;
  /** Style override applied to the outer `MagicCard`. */
  style?: StyleProp<ViewStyle>;
  /** React 19 ref forwarded to the outer container `View`. */
  ref?: Ref<View>;
}

const MODE_LABELS: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Sign In',
  'sign-up': 'Sign Up',
  'forgot-password': 'Reset Password',
};

const DEFAULT_TITLES: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Welcome back',
  'sign-up': 'Create your account',
  'forgot-password': 'Reset your password',
};

const DEFAULT_SUBMIT_LABELS: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Sign In',
  'sign-up': 'Create Account',
  'forgot-password': 'Send Reset Link',
};

const OAUTH_DEFAULT_ICONS: Record<string, string> = {
  google: 'account_circle',
  github: 'code',
  apple: 'phone_iphone',
  microsoft: 'window',
};

function normalizeValues(
  values?: Partial<MagicAuthFormValues>,
): MagicAuthFormValues {
  return {
    email: '',
    ...values,
  };
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 440,
  },
  body: {
    gap: 16,
  },
  header: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
  fields: {
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
  oauthSection: {
    gap: 10,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dividerLine: {
    flex: 1,
  },
  dividerLabel: {
    fontSize: 12,
  },
  oauthButtons: {
    gap: 8,
  },
});

/**
 * React Native Paper v5 implementation of `MagicAuthForm` (Organism).
 *
 * Composes `MagicCard`, `MagicTabs`, `MagicFormField`, `MagicTextInput`,
 * `MagicCheckBox`, `MagicButton`, `MagicAlert`, and `MagicProgressIndicator`.
 */
export function MagicAuthForm({
  id,
  testId,
  ariaLabel = 'Authentication form',
  mode,
  defaultMode = 'sign-in',
  availableModes = ['sign-in', 'sign-up', 'forgot-password'],
  title,
  subtitle,
  logo,
  values,
  errors,
  statusMessage,
  statusSeverity = 'info',
  oauthProviders = [],
  showRememberMe = true,
  showTermsCheckbox = true,
  showPasswordToggle = true,
  submitLabel,
  termsLabel = 'I agree to the Terms of Service and Privacy Policy',
  elevated = true,
  color = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  readOnly = false,
  onModeChange,
  onValuesChange,
  onSubmit,
  onOAuthClick,
  onForgotPasswordClick,
  footerSlot,
  style,
  ref,
}: MagicAuthFormProps) {
  const colors = useMagicPaperColors();
  const intent = resolveMagicPaperIntent(colors, color);

  const [currentMode, setCurrentMode] = useControllableState<MagicAuthFormMode>(
    {
      value: mode,
      defaultValue: defaultMode,
      onChange: onModeChange,
    },
  );

  const [internalValues, setInternalValues] = useState<MagicAuthFormValues>(
    () => normalizeValues(values),
  );
  const currentValues: MagicAuthFormValues =
    values !== undefined ? normalizeValues(values) : internalValues;

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isFormDisabled = disabled || loading;

  const updateField = <K extends keyof MagicAuthFormValues>(
    field: K,
    nextValue: MagicAuthFormValues[K],
  ) => {
    if (isFormDisabled || readOnly) {
      return;
    }
    const nextValues: MagicAuthFormValues = normalizeValues({
      ...currentValues,
      [field]: nextValue,
    });
    if (values === undefined) {
      setInternalValues(nextValues);
    }
    onValuesChange?.(nextValues);
  };

  const handleSubmit = () => {
    if (isFormDisabled || readOnly) {
      return;
    }
    onSubmit?.(normalizeValues(currentValues), currentMode);
  };

  const handleForgotPassword = () => {
    if (isFormDisabled) {
      return;
    }
    if (onForgotPasswordClick) {
      onForgotPasswordClick();
    } else if (availableModes.includes('forgot-password')) {
      setCurrentMode('forgot-password');
    }
  };

  const modeTabs: readonly TabItem[] = availableModes.map((m) => ({
    id: m,
    label: MODE_LABELS[m],
    disabled: isFormDisabled,
  }));

  const resolvedTitle = title ?? DEFAULT_TITLES[currentMode];
  const resolvedSubmitLabel = submitLabel ?? DEFAULT_SUBMIT_LABELS[currentMode];

  return (
    <MagicCard
      ref={ref}
      id={id}
      testId={testId}
      ariaLabel={ariaLabel}
      appearance={elevated ? 'raised' : 'outlined'}
      style={[styles.card, style]}
    >
      <View
        style={styles.body}
        accessibilityState={{ busy: loading, disabled: isFormDisabled }}
      >
        {loading && (
          <MagicProgressIndicator
            type="bar"
            mode="indeterminate"
            color={color}
            size="xs"
          />
        )}

        <View style={styles.header}>
          {logo !== undefined &&
            (typeof logo === 'string' ? (
              <MagicIcon icon={logo} size={28} color={intent.main} />
            ) : (
              logo
            ))}
          <Text style={[styles.title, { color: colors.onSurface }]}>
            {resolvedTitle}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
              {subtitle}
            </Text>
          )}
        </View>

        {availableModes.length > 1 && (
          <MagicTabs
            items={modeTabs}
            activeTabId={currentMode}
            color={color}
            size={size}
            variant="primary"
            onTabChange={(tabId) => {
              if (!isFormDisabled) {
                setCurrentMode(tabId as MagicAuthFormMode);
              }
            }}
          />
        )}

        {errors?.form && (
          <MagicAlert
            severity="error"
            message={errors.form}
            testId={testId ? `${testId}-form-error` : undefined}
          />
        )}

        {statusMessage && (
          <MagicAlert
            severity={statusSeverity}
            message={statusMessage}
            testId={testId ? `${testId}-status-alert` : undefined}
          />
        )}

        <View style={styles.fields}>
          {currentMode === 'sign-up' && (
            <MagicFormField
              label="Full Name"
              required
              disabled={isFormDisabled}
              errorText={errors?.fullName}
              prefix={
                <MagicIcon
                  icon="person"
                  size={18}
                  color={colors.onSurfaceVariant}
                />
              }
            >
              <MagicTextInput
                type="text"
                placeholder="Ada Lovelace"
                value={currentValues.fullName ?? ''}
                readOnly={readOnly}
                disabled={isFormDisabled}
                size={size}
                invalid={Boolean(errors?.fullName)}
                testId={testId ? `${testId}-full-name` : undefined}
                onChange={(val) => updateField('fullName', val)}
              />
            </MagicFormField>
          )}

          <MagicFormField
            label="Email"
            required
            disabled={isFormDisabled}
            errorText={errors?.email}
            prefix={
              <MagicIcon
                icon="mail"
                size={18}
                color={colors.onSurfaceVariant}
              />
            }
          >
            <MagicTextInput
              type="email"
              placeholder="you@example.com"
              value={currentValues.email}
              readOnly={readOnly}
              disabled={isFormDisabled}
              size={size}
              invalid={Boolean(errors?.email)}
              testId={testId ? `${testId}-email` : undefined}
              onChange={(val) => updateField('email', val)}
            />
          </MagicFormField>

          {currentMode !== 'forgot-password' && (
            <MagicFormField
              label="Password"
              required
              disabled={isFormDisabled}
              errorText={errors?.password}
              prefix={
                <MagicIcon
                  icon="lock"
                  size={18}
                  color={colors.onSurfaceVariant}
                />
              }
              suffix={
                showPasswordToggle ? (
                  <MagicButton
                    kind="icon"
                    variant="text"
                    color="neutral"
                    size="xs"
                    label={showPassword ? 'Hide password' : 'Show password'}
                    leadingIcon={
                      showPassword ? 'visibility_off' : 'visibility'
                    }
                    ariaLabel={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    disabled={isFormDisabled}
                    testId={testId ? `${testId}-password-toggle` : undefined}
                    onPress={() => setShowPassword((prev) => !prev)}
                  />
                ) : undefined
              }
            >
              <MagicTextInput
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={currentValues.password ?? ''}
                readOnly={readOnly}
                disabled={isFormDisabled}
                size={size}
                invalid={Boolean(errors?.password)}
                testId={testId ? `${testId}-password` : undefined}
                onChange={(val) => updateField('password', val)}
                onSubmit={handleSubmit}
              />
            </MagicFormField>
          )}

          {currentMode === 'sign-up' && (
            <MagicFormField
              label="Confirm Password"
              required
              disabled={isFormDisabled}
              errorText={errors?.confirmPassword}
              prefix={
                <MagicIcon
                  icon="lock_reset"
                  size={18}
                  color={colors.onSurfaceVariant}
                />
              }
              suffix={
                showPasswordToggle ? (
                  <MagicButton
                    kind="icon"
                    variant="text"
                    color="neutral"
                    size="xs"
                    label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    leadingIcon={
                      showConfirmPassword ? 'visibility_off' : 'visibility'
                    }
                    ariaLabel={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    disabled={isFormDisabled}
                    onPress={() => setShowConfirmPassword((prev) => !prev)}
                  />
                ) : undefined
              }
            >
              <MagicTextInput
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm password"
                value={currentValues.confirmPassword ?? ''}
                readOnly={readOnly}
                disabled={isFormDisabled}
                size={size}
                invalid={Boolean(errors?.confirmPassword)}
                testId={testId ? `${testId}-confirm-password` : undefined}
                onChange={(val) => updateField('confirmPassword', val)}
              />
            </MagicFormField>
          )}

          {currentMode === 'sign-in' && (
            <View style={styles.rowBetween}>
              {showRememberMe && (
                <MagicCheckBox
                  label="Remember me"
                  checked={Boolean(currentValues.rememberMe)}
                  disabled={isFormDisabled || readOnly}
                  color={color}
                  size={size}
                  onChange={(checked) => updateField('rememberMe', checked)}
                />
              )}
              <MagicButton
                variant="text"
                color={color}
                size="sm"
                label="Forgot password?"
                disabled={isFormDisabled}
                testId={testId ? `${testId}-forgot-link` : undefined}
                onPress={handleForgotPassword}
              />
            </View>
          )}

          {currentMode === 'sign-up' && showTermsCheckbox && (
            <View>
              <MagicCheckBox
                label={termsLabel}
                checked={Boolean(currentValues.acceptTerms)}
                disabled={isFormDisabled || readOnly}
                color={color}
                size={size}
                onChange={(checked) => updateField('acceptTerms', checked)}
              />
              {errors?.acceptTerms && (
                <Text
                  role="alert"
                  style={[styles.errorText, { color: colors.error }]}
                >
                  {errors.acceptTerms}
                </Text>
              )}
            </View>
          )}

          <MagicButton
            variant="filled"
            color={color}
            size={size}
            fullWidth
            label={resolvedSubmitLabel}
            disabled={isFormDisabled || readOnly}
            loading={loading}
            testId={testId ? `${testId}-submit` : undefined}
            onPress={handleSubmit}
          />
        </View>

        {oauthProviders.length > 0 && currentMode !== 'forgot-password' && (
          <View style={styles.oauthSection}>
            <View style={styles.dividerRow}>
              <Divider style={styles.dividerLine} />
              <Text
                style={[styles.dividerLabel, { color: colors.onSurfaceVariant }]}
              >
                Or continue with
              </Text>
              <Divider style={styles.dividerLine} />
            </View>
            <View style={styles.oauthButtons}>
              {oauthProviders.map((provider) => (
                <MagicButton
                  key={provider.id}
                  variant="outlined"
                  color="neutral"
                  size={size}
                  fullWidth
                  label={provider.label}
                  leadingIcon={
                    provider.icon ?? OAUTH_DEFAULT_ICONS[provider.id] ?? 'login'
                  }
                  disabled={isFormDisabled || Boolean(provider.disabled)}
                  testId={testId ? `${testId}-oauth-${provider.id}` : undefined}
                  onPress={() => {
                    if (!isFormDisabled && !provider.disabled) {
                      onOAuthClick?.(provider);
                    }
                  }}
                />
              ))}
            </View>
          </View>
        )}

        {footerSlot !== undefined && <View>{footerSlot}</View>}
      </View>
    </MagicCard>
  );
}
