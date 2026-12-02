import {
  useState,
  type FormEvent,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { type SxProps, type Theme } from '@mui/material/styles';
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

export type {
  MagicAuthFormErrors,
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
};

/**
 * Slot-level HTML prop overrides for {@link MagicAuthForm}.
 */
export interface MagicAuthFormSlotProps {
  /** Additional native attributes applied to the root card container. */
  root?: Omit<HTMLAttributes<HTMLDivElement>, 'color'>;
}

/**
 * Props for {@link MagicAuthForm}, extending {@link AuthFormOrganismProps} with
 * React 19 / MUI v9 ergonomics (`logo`, `footerSlot`, `sx`, `slotProps`,
 * `className`, and direct `ref` prop).
 */
export interface MagicAuthFormProps extends Omit<AuthFormOrganismProps, 'logo'> {
  /** Optional brand logo React node or Material Icons name rendered above the heading. */
  logo?: ReactNode;
  /** Optional custom footer React node rendered beneath the form. */
  footerSlot?: ReactNode;
  /** Optional MUI `sx` overrides applied to the outer `MagicCard`. */
  sx?: SxProps<Theme>;
  /** Optional slot-level attribute overrides forwarded to the root element. */
  slotProps?: MagicAuthFormSlotProps;
  /** Optional CSS class name applied to the outer `MagicCard`. */
  className?: string;
  /** React 19 ref forwarded directly to the underlying card `<div>` element. */
  ref?: Ref<HTMLDivElement>;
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

/**
 * Material 3 React 19 implementation of `MagicAuthForm` (Organism).
 *
 * Composes `MagicCard`, `MagicTabs`, `MagicFormField`, `MagicTextInput`,
 * `MagicCheckBox`, `MagicButton`, `MagicAlert`, and `MagicProgressIndicator`
 * for Sign-In, Sign-Up, Forgot Password, and OAuth/Social authentication flows.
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
  sx,
  slotProps,
  className,
  ref,
}: MagicAuthFormProps) {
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

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
  const extraSx = Array.isArray(sx) ? sx : sx ? [sx] : [];

  return (
    <MagicCard
      ref={ref}
      id={id}
      testId={testId}
      ariaLabel={ariaLabel}
      appearance={elevated ? 'raised' : 'outlined'}
      className={className}
      slotProps={slotProps}
      sx={[{ maxWidth: 440, width: '100%', overflow: 'hidden' }, ...extraSx]}
    >
      {loading && (
        <Box sx={{ mb: 1.5 }}>
          <MagicProgressIndicator
            type="bar"
            mode="indeterminate"
            color={color}
            size="xs"
          />
        </Box>
      )}

      <Stack spacing={2.5} aria-busy={loading || undefined}>
        <Stack spacing={0.75} sx={{ alignItems: 'center', textAlign: 'center' }}>
          {logo !== undefined && (
            <Box sx={{ display: 'inline-flex', color: `${color}.main` }}>
              {typeof logo === 'string' ? (
                <MagicIcon icon={logo} size="lg" />
              ) : (
                logo
              )}
            </Box>
          )}
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
            {resolvedTitle}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Stack>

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

        <Box
          component="form"
          noValidate
          onSubmit={handleFormSubmit}
          aria-label={ariaLabel}
        >
          <Stack spacing={2}>
            {currentMode === 'sign-up' && (
              <MagicFormField
                label="Full Name"
                required
                disabled={isFormDisabled}
                errorText={errors?.fullName}
                prefix={<MagicIcon icon="person" size="sm" />}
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
              prefix={<MagicIcon icon="mail" size="sm" />}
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
                prefix={<MagicIcon icon="lock" size="sm" />}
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
                      onClick={() => setShowPassword((prev) => !prev)}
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
                />
              </MagicFormField>
            )}

            {currentMode === 'sign-up' && (
              <MagicFormField
                label="Confirm Password"
                required
                disabled={isFormDisabled}
                errorText={errors?.confirmPassword}
                prefix={<MagicIcon icon="lock_reset" size="sm" />}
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
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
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
              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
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
                  onClick={handleForgotPassword}
                />
              </Stack>
            )}

            {currentMode === 'sign-up' && showTermsCheckbox && (
              <Box>
                <MagicCheckBox
                  label={termsLabel}
                  checked={Boolean(currentValues.acceptTerms)}
                  disabled={isFormDisabled || readOnly}
                  color={color}
                  size={size}
                  onChange={(checked) => updateField('acceptTerms', checked)}
                />
                {errors?.acceptTerms && (
                  <Typography
                    variant="caption"
                    color="error"
                    role="alert"
                    sx={{ display: 'block', mt: 0.5 }}
                  >
                    {errors.acceptTerms}
                  </Typography>
                )}
              </Box>
            )}

            <MagicButton
              type="submit"
              variant="filled"
              color={color}
              size={size}
              fullWidth
              label={resolvedSubmitLabel}
              disabled={isFormDisabled || readOnly}
              loading={loading}
              testId={testId ? `${testId}-submit` : undefined}
            />
          </Stack>
        </Box>

        {oauthProviders.length > 0 && currentMode !== 'forgot-password' && (
          <Stack spacing={1.5}>
            <Divider>
              <Typography variant="caption" color="text.secondary">
                Or continue with
              </Typography>
            </Divider>
            <Stack spacing={1}>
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
                  onClick={() => {
                    if (!isFormDisabled && !provider.disabled) {
                      onOAuthClick?.(provider);
                    }
                  }}
                />
              ))}
            </Stack>
          </Stack>
        )}

        {footerSlot !== undefined && <Box>{footerSlot}</Box>}
      </Stack>
    </MagicCard>
  );
}
