import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import {
  AUTH_FORM_MODES,
  type AlertSeverity,
  type AtomicSize,
  type AuthFormOrganismProps,
  type ColorIntent,
  type MagicAuthFormErrors,
  type MagicAuthFormMode,
  type MagicAuthFormValues,
  type MagicAuthOAuthProvider,
  type TabItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicCheckBoxComponent } from '../../atoms/check-box/check-box.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import { MagicTextInputComponent } from '../../atoms/text-input/text-input.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicAlertComponent } from '../../molecules/alert/alert.component';
import { MagicCardComponent } from '../../molecules/card/card.component';
import {
  MagicFormFieldComponent,
  MagicSuffixDirective,
} from '../../molecules/form-field/form-field.component';
import { MagicTabsComponent } from '../../molecules/tabs/tabs.component';

export type {
  MagicAuthFormErrors,
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
};

type AuthFormSignalInputs = Omit<
  AuthFormOrganismProps,
  | 'onModeChange'
  | 'onValuesChange'
  | 'onSubmit'
  | 'onOAuthClick'
  | 'onForgotPasswordClick'
>;

const MODE_LABELS: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Sign In',
  'sign-up': 'Sign Up',
  'forgot-password': 'Reset Password',
};

const DEFAULT_SUBMIT_LABELS: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Sign In',
  'sign-up': 'Create Account',
  'forgot-password': 'Send Reset Link',
};

const DEFAULT_TITLES: Record<MagicAuthFormMode, string> = {
  'sign-in': 'Welcome back',
  'sign-up': 'Create your account',
  'forgot-password': 'Reset your password',
};

function normalizeAuthValues(
  values?: Partial<MagicAuthFormValues>,
): MagicAuthFormValues {
  return {
    ...values,
    email: values?.email ?? '',
  };
}

/**
 * Angular 22 Material 3 standalone implementation of `MagicAuthFormComponent` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicTabsComponent`, `MagicFormFieldComponent`,
 * `MagicTextInputComponent`, `MagicCheckBoxComponent`, `MagicButtonComponent`,
 * `MagicAlertComponent`, and `MagicProgressIndicatorComponent` to support Sign-In,
 * Sign-Up, Forgot Password, and OAuth/Social authentication flows.
 */
@Component({
  selector: 'magic-auth-form',
  standalone: true,
  imports: [
    MatIcon,
    MagicButtonComponent,
    MagicCheckBoxComponent,
    MagicProgressIndicatorComponent,
    MagicTextInputComponent,
    MagicAlertComponent,
    MagicCardComponent,
    MagicFormFieldComponent,
    MagicSuffixDirective,
    MagicTabsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './auth-form.component.html',
  styleUrl: './auth-form.component.scss',
})
export class MagicAuthFormComponent
  implements SignalProps<AuthFormSignalInputs>
{
  /** Id applied to the inner form container (removed from host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the inner form card container. */
  readonly testId = input<string>();
  /** Accessible name applied to the form landmark (`aria-label`). */
  readonly ariaLabel = input<string>();
  /** Controlled active authentication mode (`'sign-in' | 'sign-up' | 'forgot-password'`). */
  readonly mode = input<MagicAuthFormMode | undefined>(undefined);
  /** Initial authentication mode when uncontrolled. */
  readonly defaultMode = input<MagicAuthFormMode>('sign-in');
  /** Modes displayed in the integrated `MagicTabs` mode switcher. */
  readonly availableModes = input<readonly MagicAuthFormMode[]>(AUTH_FORM_MODES);
  /** Optional heading title rendered in the card header. */
  readonly title = input<string>();
  /** Optional supporting subtitle rendered below `title`. */
  readonly subtitle = input<string>();
  /** Optional brand logo icon name or node rendered above the heading. */
  readonly logo = input<unknown>();
  /** Controlled form field values. */
  readonly values = input<Partial<MagicAuthFormValues> | undefined>(undefined);
  /** Field-level and top-level (`form`) validation error messages. */
  readonly errors = input<MagicAuthFormErrors | undefined>(undefined);
  /** Optional status banner message rendered via `MagicAlert`. */
  readonly statusMessage = input<string>();
  /** Semantic severity for `statusMessage`. */
  readonly statusSeverity = input<AlertSeverity>('info');
  /** Optional list of OAuth/social provider buttons. */
  readonly oauthProviders = input<readonly MagicAuthOAuthProvider[]>([]);
  /** Renders the "Remember me" checkbox in sign-in mode when true. */
  readonly showRememberMe = input<boolean>(true);
  /** Renders the terms acceptance checkbox in sign-up mode when true. */
  readonly showTermsCheckbox = input<boolean>(true);
  /** Renders a show/hide visibility toggle on password inputs when true. */
  readonly showPasswordToggle = input<boolean>(true);
  /** Optional custom label for the primary submit button. */
  readonly submitLabel = input<string>();
  /** Optional custom label for the terms acceptance checkbox. */
  readonly termsLabel = input<string>('I agree to the Terms of Service');
  /** Applies elevated card shadow styling when true. */
  readonly elevated = input<boolean>(true);
  /** Semantic color intent applied to primary action and accents. */
  readonly color = input<ColorIntent>('primary');
  /** Standardized component density/size preset (`xs`..`xl`). */
  readonly size = input<AtomicSize>('md');
  /** Disables all form inputs and buttons when true. */
  readonly disabled = input<boolean>(false);
  /** Displays a loading indicator and prevents duplicate submission when true. */
  readonly loading = input<boolean>(false);
  /** Prevents editing field values while keeping them readable when true. */
  readonly readOnly = input<boolean>(false);

  /** Emits when the active authentication mode changes. */
  readonly modeChange = output<MagicAuthFormMode>();
  /** Emits normalized form values whenever any field changes. */
  readonly valuesChange = output<MagicAuthFormValues>();
  /** Emits `{ values, mode }` when the form is submitted. */
  readonly formSubmitted = output<{
    values: MagicAuthFormValues;
    mode: MagicAuthFormMode;
  }>();
  /** Emits when an enabled OAuth/social provider button is activated. */
  readonly oauthClick = output<MagicAuthOAuthProvider>();
  /** Emits when the "Forgot password?" action is activated. */
  readonly forgotPasswordClick = output<void>();

  private readonly uncontrolledMode = signal<MagicAuthFormMode | undefined>(
    undefined,
  );
  private readonly uncontrolledValues = signal<MagicAuthFormValues>({
    email: '',
  });
  protected readonly passwordVisible = signal<boolean>(false);
  protected readonly confirmPasswordVisible = signal<boolean>(false);

  /** Effective active authentication mode. */
  readonly currentMode = computed<MagicAuthFormMode>(
    () => this.mode() ?? this.uncontrolledMode() ?? this.defaultMode(),
  );

  /** Effective normalized form values (`{ email: '', ...values }`). */
  readonly currentValues = computed<MagicAuthFormValues>(() => {
    const controlled = this.values();
    if (controlled !== undefined) {
      return normalizeAuthValues(controlled);
    }
    return normalizeAuthValues(this.uncontrolledValues());
  });

  protected readonly modeTabs = computed<readonly TabItem[]>(() =>
    this.availableModes().map((modeId) => ({
      id: modeId,
      label: MODE_LABELS[modeId],
      disabled: this.disabled() || this.loading(),
    })),
  );

  protected readonly showModeTabs = computed(
    () => this.availableModes().length > 1,
  );

  protected readonly resolvedTitle = computed(
    () => this.title() || DEFAULT_TITLES[this.currentMode()],
  );

  protected readonly resolvedSubmitLabel = computed(
    () => this.submitLabel() || DEFAULT_SUBMIT_LABELS[this.currentMode()],
  );

  protected readonly logoString = computed(() => {
    const logoVal = this.logo();
    return typeof logoVal === 'string' && logoVal.trim().length > 0
      ? logoVal.trim()
      : undefined;
  });

  protected readonly isInteractiveDisabled = computed(
    () => this.disabled() || this.loading(),
  );

  protected readonly hostClasses = computed(() =>
    [
      'magic-auth-form',
      `magic-auth-form--mode-${this.currentMode()}`,
      `magic-auth-form--color-${this.color()}`,
      `magic-auth-form--size-${this.size()}`,
      this.disabled() ? 'magic-auth-form--disabled' : '',
      this.loading() ? 'magic-auth-form--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected handleModeTabChange(tabId: string): void {
    if (this.isInteractiveDisabled()) {
      return;
    }
    const nextMode = tabId as MagicAuthFormMode;
    if (this.mode() === undefined) {
      this.uncontrolledMode.set(nextMode);
    }
    this.modeChange.emit(nextMode);
  }

  protected updateField<K extends keyof MagicAuthFormValues>(
    field: K,
    value: MagicAuthFormValues[K],
  ): void {
    if (this.isInteractiveDisabled() || this.readOnly()) {
      return;
    }
    const next = normalizeAuthValues({
      ...this.currentValues(),
      [field]: value,
    });
    if (this.values() === undefined) {
      this.uncontrolledValues.set(next);
    }
    this.valuesChange.emit(next);
  }

  protected togglePasswordVisibility(): void {
    if (this.disabled()) {
      return;
    }
    this.passwordVisible.update((prev) => !prev);
  }

  protected toggleConfirmPasswordVisibility(): void {
    if (this.disabled()) {
      return;
    }
    this.confirmPasswordVisible.update((prev) => !prev);
  }

  protected handleForgotPassword(): void {
    if (this.isInteractiveDisabled()) {
      return;
    }
    this.forgotPasswordClick.emit();
    if (
      this.mode() === undefined &&
      this.availableModes().includes('forgot-password')
    ) {
      this.uncontrolledMode.set('forgot-password');
      this.modeChange.emit('forgot-password');
    }
  }

  protected handleOAuthClick(provider: MagicAuthOAuthProvider): void {
    if (this.isInteractiveDisabled() || this.readOnly() || provider.disabled) {
      return;
    }
    this.oauthClick.emit(provider);
  }

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    if (this.isInteractiveDisabled() || this.readOnly()) {
      return;
    }
    const normalized = normalizeAuthValues(this.currentValues());
    this.formSubmitted.emit({
      values: normalized,
      mode: this.currentMode(),
    });
  }
}
