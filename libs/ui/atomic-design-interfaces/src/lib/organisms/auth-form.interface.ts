import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';
import type { AlertSeverity } from '../molecules/alert.interface.js';

/** Supported authentication workflow modes for `MagicAuthForm`. */
export const AUTH_FORM_MODES = [
  'sign-in',
  'sign-up',
  'forgot-password',
] as const;

/** Authentication workflow mode union (`'sign-in' | 'sign-up' | 'forgot-password'`). */
export type MagicAuthFormMode = (typeof AUTH_FORM_MODES)[number];

/** Built-in OAuth/social provider identifiers for `MagicAuthForm`. */
export const AUTH_OAUTH_PROVIDERS = [
  'google',
  'github',
  'apple',
  'microsoft',
] as const;

/** Built-in OAuth/social provider identifier union. */
export type MagicAuthOAuthProviderId = (typeof AUTH_OAUTH_PROVIDERS)[number];

/** OAuth/social sign-in provider button descriptor for `MagicAuthForm`. */
export interface MagicAuthOAuthProvider {
  /** Provider identifier (built-in or custom). */
  id: MagicAuthOAuthProviderId | string;
  /** Visible provider button label (e.g., `'Continue with Google'`). */
  label: string;
  /** Optional Material icon or brand icon identifier. */
  icon?: string;
  /** Disables interaction on this provider button when true. */
  disabled?: boolean;
}

/** Form field values managed or submitted by `MagicAuthForm`. */
export interface MagicAuthFormValues {
  /** User email address (required across all modes). */
  email: string;
  /** Account password (used in `'sign-in'` and `'sign-up'` modes). */
  password?: string;
  /** Password confirmation field (used in `'sign-up'` mode). */
  confirmPassword?: string;
  /** User display/full name (used in `'sign-up'` mode). */
  fullName?: string;
  /** Persistent session preference (used in `'sign-in'` mode). */
  rememberMe?: boolean;
  /** Terms of service acceptance flag (used in `'sign-up'` mode). */
  acceptTerms?: boolean;
}

/** Field-level and top-level (`'form'`) validation error messages for `MagicAuthForm`. */
export type MagicAuthFormErrors = Partial<
  Record<keyof MagicAuthFormValues | 'form', string>
>;

/**
 * Framework-agnostic Atomic Design contract for `MagicAuthForm` (Organism).
 *
 * Composes `Card`, `FormField`, `TextInput`, `CheckBox`, `Button`, `Alert`,
 * and `Tabs` to support Sign-In, Sign-Up, Forgot Password, and OAuth/Social
 * authentication flows with validation states and loading indicators.
 */
export interface AuthFormOrganismProps extends BaseOrganismProps {
  /** Controlled active authentication mode (default `'sign-in'`). */
  mode?: MagicAuthFormMode;
  /** Initial authentication mode when uncontrolled. */
  defaultMode?: MagicAuthFormMode;
  /** Modes displayed in the integrated `MagicTabs` mode switcher. */
  availableModes?: readonly MagicAuthFormMode[];
  /** Optional heading title rendered in the card header. */
  title?: string;
  /** Optional supporting subtitle rendered below `title`. */
  subtitle?: string;
  /** Optional brand logo asset/node rendered above the heading. */
  logo?: unknown;
  /** Controlled form field values. */
  values?: Partial<MagicAuthFormValues>;
  /** Field-level and top-level (`form`) validation error messages. */
  errors?: MagicAuthFormErrors;
  /** Optional status banner message rendered via `MagicAlert` (e.g., reset email sent). */
  statusMessage?: string;
  /** Semantic severity for `statusMessage` (`'info' | 'success' | 'warning' | 'error'`). */
  statusSeverity?: AlertSeverity;
  /** Optional list of OAuth/social provider buttons. */
  oauthProviders?: readonly MagicAuthOAuthProvider[];
  /** Renders the "Remember me" `MagicCheckBox` in sign-in mode when true. */
  showRememberMe?: boolean;
  /** Renders the terms acceptance `MagicCheckBox` in sign-up mode when true. */
  showTermsCheckbox?: boolean;
  /** Renders a show/hide visibility toggle on password inputs when true. */
  showPasswordToggle?: boolean;
  /** Optional custom label for the primary submit `MagicButton`. */
  submitLabel?: string;
  /** Optional custom label for the terms acceptance checkbox. */
  termsLabel?: string;
  /** Applies elevated card shadow styling when true. */
  elevated?: boolean;
  /** Semantic color intent applied to primary action and accents. */
  color?: ColorIntent;
  /** Standardized component density/size preset. */
  size?: AtomicSize;
  /** Disables all form inputs and buttons when true. */
  disabled?: boolean;
  /** Displays a loading indicator and prevents duplicate submission when true. */
  loading?: boolean;
  /** Prevents editing field values while keeping them readable when true. */
  readOnly?: boolean;
  /** Callback fired when the active authentication mode changes. */
  onModeChange?: (mode: MagicAuthFormMode) => void;
  /** Callback fired whenever any form field value changes. */
  onValuesChange?: (values: MagicAuthFormValues) => void;
  /** Callback fired when the form is submitted with current values and active mode. */
  onSubmit?: (values: MagicAuthFormValues, mode: MagicAuthFormMode) => void;
  /** Callback fired when an enabled OAuth/social provider button is activated. */
  onOAuthClick?: (provider: MagicAuthOAuthProvider) => void;
  /** Callback fired when the "Forgot password?" link/action is activated. */
  onForgotPasswordClick?: () => void;
}

/** Public alias for `AuthFormOrganismProps`. */
export type MagicAuthFormProps = AuthFormOrganismProps;
