import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import type { MagicAuthFormMode } from '@mono-magic/atomic-design-interfaces';
import { MagicAuthTemplateComponent, type MagicAuthTemplateSubmit } from '@mono-magic/ng-mat';
import { AuthService } from '../core/auth.service';

/** Sign-in and sign-up page; sign-up lets the user pick the student or teacher role. */
@Component({
  selector: 'rl-login-page',
  imports: [MagicAuthTemplateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <magic-auth-template
      testId="login"
      brandTitle="Reflective Learning"
      tagline="Read a topic chapter by chapter, then check what stuck."
      [highlights]="highlights"
      [mode]="mode()"
      [showRolePicker]="mode() === 'sign-up'"
      [form]="{
        availableModes: ['sign-in', 'sign-up'],
        loading: loading(),
        statusMessage: status()?.message,
        statusSeverity: status()?.kind === 'notice' ? 'info' : 'error',
        showRememberMe: false,
      }"
      (modeChange)="onModeChange($event)"
      (submitted)="onSubmit($event)"
    />
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly highlights = [
    'Wikipedia, pasted text or Markdown topics',
    'Chapter-gated multiple-choice quizzes',
    'Free-text answers graded by meaning',
  ];
  protected readonly mode = signal<MagicAuthFormMode>('sign-in');
  protected readonly loading = signal(false);
  protected readonly status = signal<{ kind: 'error' | 'notice'; message: string } | undefined>(undefined);

  protected onModeChange(mode: MagicAuthFormMode): void {
    this.mode.set(mode);
    this.status.set(undefined);
  }

  protected async onSubmit({ values, mode, role }: MagicAuthTemplateSubmit): Promise<void> {
    if (this.loading()) {
      return;
    }
    this.loading.set(true);
    this.status.set(undefined);
    const password = values.password ?? '';
    const outcome =
      mode === 'sign-up'
        ? await this.auth.signUp(values.email, password, role ?? 'student', values.fullName)
        : await this.auth.signIn(values.email, password).then((message) =>
            message ? ({ kind: 'error', message } as const) : undefined,
          );
    this.loading.set(false);
    if (outcome) {
      this.status.set(outcome);
      return;
    }
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    await this.router.navigateByUrl(returnUrl?.startsWith('/') ? returnUrl : '/library');
  }
}
