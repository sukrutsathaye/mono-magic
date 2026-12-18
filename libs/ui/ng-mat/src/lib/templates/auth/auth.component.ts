import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import type {
  AuthTemplateProps,
  ButtonToggleOption,
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
  MagicAuthRoleOption,
  MagicAuthTemplateFormProps,
  MagicAuthTemplateRole,
} from '@mono-magic/atomic-design-interfaces';
import { MagicButtonToggleComponent } from '../../atoms/button-toggle/button-toggle.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicAuthFormComponent } from '../../organisms/auth-form/auth-form.component';

export type { MagicAuthRoleOption, MagicAuthTemplateFormProps, MagicAuthTemplateRole };

type AuthTemplateSignalInputs = Omit<
  AuthTemplateProps,
  'onModeChange' | 'onRoleChange' | 'onSubmit' | 'onOAuthClick' | 'onForgotPasswordClick'
>;

/** Default sign-up roles. */
export const DEFAULT_AUTH_ROLES: readonly MagicAuthRoleOption[] = [
  { value: 'student', label: 'Student', description: 'Read topics and take chapter quizzes.' },
  { value: 'teacher', label: 'Teacher', description: 'Curate keywords and questions for your class.' },
];

/** Submit payload of `MagicAuthTemplateComponent`. */
export interface MagicAuthTemplateSubmit {
  /** Form values. */
  values: MagicAuthFormValues;
  /** Auth mode the form was in. */
  mode: MagicAuthFormMode;
  /** Chosen role; set only in sign-up mode. */
  role?: MagicAuthTemplateRole;
}

/**
 * Angular 22 Material 3 standalone implementation of `MagicAuthTemplate` (Template).
 *
 * A split page: a brand panel (title, tagline, highlights) beside
 * `MagicAuthFormComponent`, with a `MagicButtonToggleComponent` role picker
 * shown while signing up. The mode and role are controlled or uncontrolled.
 *
 * @example
 * ```html
 * <magic-auth-template
 *   brandTitle="Reflective Learning"
 *   [form]="{ availableModes: ['sign-in', 'sign-up'], loading: busy() }"
 *   (submitted)="auth($event.values, $event.mode, $event.role)"
 * />
 * ```
 */
@Component({
  selector: 'magic-auth-template',
  standalone: true,
  imports: [MagicAuthFormComponent, MagicButtonToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
})
export class MagicAuthTemplateComponent implements SignalProps<AuthTemplateSignalInputs> {
  /** Id applied to the page region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the page region. */
  readonly testId = input<string>();
  /** Accessible name of the page region. */
  readonly ariaLabel = input<string>();
  /** Product name in the brand panel. */
  readonly brandTitle = input.required<string>();
  /** Tagline under the brand title. */
  readonly tagline = input<string>();
  /** Selling points listed in the brand panel. */
  readonly highlights = input<readonly string[]>([]);
  /** Controlled auth mode. */
  readonly mode = input<MagicAuthFormMode | undefined>(undefined);
  /** Initial auth mode when uncontrolled. */
  readonly defaultMode = input<MagicAuthFormMode>('sign-in');
  /** Props forwarded to the auth form. */
  readonly form = input<MagicAuthTemplateFormProps>({});
  /** Roles offered while signing up. */
  readonly roles = input<readonly MagicAuthRoleOption[]>(DEFAULT_AUTH_ROLES);
  /** Controlled sign-up role. */
  readonly role = input<MagicAuthTemplateRole | undefined>(undefined);
  /** Initial sign-up role when uncontrolled. */
  readonly defaultRole = input<MagicAuthTemplateRole>('student');
  /** Renders the role picker in sign-up mode. */
  readonly showRolePicker = input<boolean>(true);

  /** Emits the auth mode when it changes. */
  readonly modeChange = output<MagicAuthFormMode>();
  /** Emits the sign-up role when it changes. */
  readonly roleChange = output<MagicAuthTemplateRole>();
  /** Emits `{ values, mode, role? }` on submit. */
  readonly submitted = output<MagicAuthTemplateSubmit>();
  /** Emits the chosen OAuth provider. */
  readonly oauthClick = output<MagicAuthOAuthProvider>();
  /** Emits when "Forgot password" is activated. */
  readonly forgotPasswordClick = output<void>();

  private readonly internalMode = signal<MagicAuthFormMode | undefined>(undefined);
  private readonly internalRole = signal<MagicAuthTemplateRole | undefined>(undefined);

  /** Effective auth mode. */
  readonly currentMode = computed<MagicAuthFormMode>(
    () => this.mode() ?? this.internalMode() ?? this.defaultMode(),
  );

  /** Effective sign-up role. */
  readonly currentRole = computed<MagicAuthTemplateRole>(
    () => this.role() ?? this.internalRole() ?? this.defaultRole(),
  );

  /** True when the role picker is visible. */
  readonly rolePickerVisible = computed(
    () => this.showRolePicker() && this.currentMode() === 'sign-up' && this.roles().length > 0,
  );

  /** Description of the current role, if any. */
  readonly roleDescription = computed(
    () => this.roles().find((r) => r.value === this.currentRole())?.description ?? '',
  );

  protected readonly roleOptions = computed<ButtonToggleOption<MagicAuthTemplateRole>[]>(() =>
    this.roles().map((r) => ({ value: r.value, label: r.label })),
  );

  protected readonly formLocked = computed(
    () => Boolean(this.form().disabled) || Boolean(this.form().loading),
  );

  protected readonly hostClasses = computed(() =>
    [
      'magic-auth-template',
      `magic-auth-template--mode-${this.currentMode()}`,
      this.form().loading ? 'magic-auth-template--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected handleModeChange(mode: MagicAuthFormMode): void {
    if (this.mode() === undefined) {
      this.internalMode.set(mode);
    }
    this.modeChange.emit(mode);
  }

  protected handleRoleChange(value: unknown): void {
    const next = this.roles().find((r) => r.value === value)?.value;
    if (next === undefined || this.formLocked()) {
      return;
    }
    if (this.role() === undefined) {
      this.internalRole.set(next);
    }
    this.roleChange.emit(next);
  }

  protected handleSubmit(event: { values: MagicAuthFormValues; mode: MagicAuthFormMode }): void {
    this.submitted.emit(
      event.mode === 'sign-up' && this.rolePickerVisible()
        ? { ...event, role: this.currentRole() }
        : event,
    );
  }
}
