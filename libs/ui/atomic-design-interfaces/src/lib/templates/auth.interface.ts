import type { BaseTemplateProps } from '../common/atomic.interface.js';
import type {
  AuthFormOrganismProps,
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
} from '../organisms/auth-form.interface.js';

/** Roles a person can pick when signing up. */
export const AUTH_TEMPLATE_ROLES = ['student', 'teacher'] as const;

/** Sign-up role union. */
export type MagicAuthTemplateRole = (typeof AUTH_TEMPLATE_ROLES)[number];

/** A selectable sign-up role. */
export interface MagicAuthRoleOption {
  /** Role value. */
  value: MagicAuthTemplateRole;
  /** Visible label. */
  label: string;
  /** Optional one-line description. */
  description?: string;
}

/** Auth form props the template forwards (callbacks are template-level). */
export type MagicAuthTemplateFormProps = Omit<
  AuthFormOrganismProps,
  | 'id'
  | 'testId'
  | 'ariaLabel'
  | 'mode'
  | 'defaultMode'
  | 'onModeChange'
  | 'onValuesChange'
  | 'onSubmit'
  | 'onOAuthClick'
  | 'onForgotPasswordClick'
>;

/**
 * Framework-agnostic Atomic Design contract for `MagicAuthTemplate` (Template).
 *
 * A split page: a brand panel (title, tagline, highlights) beside an
 * `AuthForm`, with a role picker (`ButtonToggle`) shown while signing up.
 */
export interface AuthTemplateProps extends BaseTemplateProps {
  /** Product name in the brand panel. */
  brandTitle: string;
  /** One-line tagline under the brand title. */
  tagline?: string;
  /** Short selling points listed in the brand panel. */
  highlights?: readonly string[];
  /** Controlled auth mode. */
  mode?: MagicAuthFormMode;
  /** Initial auth mode when uncontrolled (default `sign-in`). */
  defaultMode?: MagicAuthFormMode;
  /** Props forwarded to the auth form. */
  form?: MagicAuthTemplateFormProps;
  /** Roles offered while signing up (default student and teacher). */
  roles?: readonly MagicAuthRoleOption[];
  /** Controlled sign-up role. */
  role?: MagicAuthTemplateRole;
  /** Initial sign-up role when uncontrolled (default `student`). */
  defaultRole?: MagicAuthTemplateRole;
  /** Renders the role picker in sign-up mode (default `true`). */
  showRolePicker?: boolean;
  /** Fires when the auth mode changes. */
  onModeChange?: (mode: MagicAuthFormMode) => void;
  /** Fires when the sign-up role changes. */
  onRoleChange?: (role: MagicAuthTemplateRole) => void;
  /** Fires on submit; `role` is set only in sign-up mode. */
  onSubmit?: (
    values: MagicAuthFormValues,
    mode: MagicAuthFormMode,
    role?: MagicAuthTemplateRole,
  ) => void;
  /** Fires when an OAuth provider is chosen. */
  onOAuthClick?: (provider: MagicAuthOAuthProvider) => void;
  /** Fires when "Forgot password" is activated. */
  onForgotPasswordClick?: () => void;
}

/** Public alias for `AuthTemplateProps`. */
export type MagicAuthTemplateProps = AuthTemplateProps;
