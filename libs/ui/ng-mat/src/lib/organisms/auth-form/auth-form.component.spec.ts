import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicAuthOAuthProvider } from '@mono-magic/atomic-design-interfaces';
import { MagicAuthFormComponent } from './auth-form.component';

const OAUTH_PROVIDERS: readonly MagicAuthOAuthProvider[] = [
  { id: 'google', label: 'Continue with Google', icon: 'mail' },
  { id: 'github', label: 'Continue with GitHub', icon: 'code', disabled: true },
];

describe('MagicAuthFormComponent (ng-mat)', () => {
  it('renders sign-in fields by default, normalizes values, and emits formSubmitted', () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);
    const valuesSpy = vi.fn();
    const submitSpy = vi.fn();

    fixture.componentRef.setInput('testId', 'auth-card');
    fixture.componentRef.setInput('logo', 'lock');
    fixture.componentRef.setInput('subtitle', 'Access your workspace');
    fixture.componentInstance.valuesChange.subscribe(valuesSpy);
    fixture.componentInstance.formSubmitted.subscribe(submitSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="auth-card"]')).toBeTruthy();
    expect(el.textContent).toContain('Welcome back');
    expect(el.textContent).toContain('Access your workspace');

    const emailInput = el.querySelector<HTMLInputElement>('input[name="email"]');
    const passInput = el.querySelector<HTMLInputElement>('input[name="password"]');
    expect(emailInput).toBeTruthy();
    expect(passInput?.type).toBe('password');

    if (emailInput) {
      emailInput.value = 'ada@magic.dev';
      emailInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (passInput) {
      passInput.value = 'secret123';
      passInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    fixture.detectChanges();

    expect(valuesSpy).toHaveBeenLastCalledWith({
      email: 'ada@magic.dev',
      password: 'secret123',
    });

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submitSpy).toHaveBeenCalledWith({
      values: { email: 'ada@magic.dev', password: 'secret123' },
      mode: 'sign-in',
    });
  });

  it('normalizes missing email to empty string when controlled values omit email', () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);
    const submitSpy = vi.fn();

    fixture.componentRef.setInput('values', { rememberMe: true });
    fixture.componentInstance.formSubmitted.subscribe(submitSpy);
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(submitSpy).toHaveBeenCalledWith({
      values: { email: '', rememberMe: true },
      mode: 'sign-in',
    });
  });

  it('toggles password visibility in sign-in and sign-up modes', () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);

    fixture.componentRef.setInput('defaultMode', 'sign-up');
    fixture.componentRef.setInput('showPasswordToggle', true);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const togglePass = el.querySelector<HTMLButtonElement>(
      'button[aria-label="Show password"]',
    );
    const toggleConfirm = el.querySelector<HTMLButtonElement>(
      'button[aria-label="Show confirm password"]',
    );
    expect(togglePass).toBeTruthy();
    expect(toggleConfirm).toBeTruthy();

    togglePass?.click();
    toggleConfirm?.click();
    fixture.detectChanges();

    expect(
      el.querySelector<HTMLInputElement>('input[name="password"]')?.type,
    ).toBe('text');
    expect(
      el.querySelector<HTMLInputElement>('input[name="confirmPassword"]')?.type,
    ).toBe('text');
  });

  it('switches modes via forgot-password link and renders validation errors & status banner', () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);
    const forgotSpy = vi.fn();
    const modeSpy = vi.fn();

    fixture.componentRef.setInput('errors', {
      form: 'Invalid credentials',
      email: 'Email is required',
      acceptTerms: 'Please accept terms',
    });
    fixture.componentRef.setInput('statusMessage', 'Reset link dispatched');
    fixture.componentRef.setInput('statusSeverity', 'success');
    fixture.componentInstance.forgotPasswordClick.subscribe(forgotSpy);
    fixture.componentInstance.modeChange.subscribe(modeSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Invalid credentials');
    expect(el.textContent).toContain('Email is required');
    expect(el.textContent).toContain('Reset link dispatched');

    const forgotBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Forgot password?'),
    );
    forgotBtn?.click();
    fixture.detectChanges();

    expect(forgotSpy).toHaveBeenCalledTimes(1);
    expect(modeSpy).toHaveBeenCalledWith('forgot-password');
    expect(fixture.componentInstance.currentMode()).toBe('forgot-password');
    expect(el.querySelector('input[name="password"]')).toBeNull();
  });

  it('renders OAuth providers and ignores disabled provider or disabled/loading/readOnly form', () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);
    const oauthSpy = vi.fn();
    const submitSpy = vi.fn();

    fixture.componentRef.setInput('oauthProviders', OAUTH_PROVIDERS);
    fixture.componentInstance.oauthClick.subscribe(oauthSpy);
    fixture.componentInstance.formSubmitted.subscribe(submitSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const googleBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Continue with Google'),
    );
    const githubBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Continue with GitHub'),
    );
    googleBtn?.click();
    githubBtn?.click();
    expect(oauthSpy).toHaveBeenCalledTimes(1);
    expect(oauthSpy).toHaveBeenCalledWith(OAUTH_PROVIDERS[0]);

    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    expect(el.querySelector('magic-progress-indicator')).toBeTruthy();
    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submitSpy).not.toHaveBeenCalled();
  });

  it('normalizes explicit email: undefined in partial values to empty string', () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);
    const submitSpy = vi.fn();

    fixture.componentRef.setInput('values', {
      email: undefined,
      password: 'x',
    });
    fixture.componentInstance.formSubmitted.subscribe(submitSpy);
    fixture.detectChanges();

    expect(fixture.componentInstance.currentValues()).toEqual({
      email: '',
      password: 'x',
    });

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submitSpy).toHaveBeenCalledWith({
      values: { email: '', password: 'x' },
      mode: 'sign-in',
    });
  });

  it('blocks submit, field updates, and OAuth buttons/clicks when readOnly is true alone', () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);
    const valuesSpy = vi.fn();
    const submitSpy = vi.fn();
    const oauthSpy = vi.fn();

    fixture.componentRef.setInput('readOnly', true);
    fixture.componentRef.setInput('oauthProviders', OAUTH_PROVIDERS);
    fixture.componentInstance.valuesChange.subscribe(valuesSpy);
    fixture.componentInstance.formSubmitted.subscribe(submitSpy);
    fixture.componentInstance.oauthClick.subscribe(oauthSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const emailInput = el.querySelector<HTMLInputElement>('input[name="email"]');
    expect(emailInput?.readOnly).toBe(true);
    if (emailInput) {
      emailInput.value = 'readonly@magic.dev';
      emailInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(valuesSpy).not.toHaveBeenCalled();

    const submitBtn = el.querySelector<HTMLButtonElement>('button[type="submit"]');
    expect(submitBtn?.disabled).toBe(true);
    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submitSpy).not.toHaveBeenCalled();

    const googleBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Continue with Google'),
    );
    expect(googleBtn?.disabled).toBe(true);
    googleBtn?.click();
    (
      fixture.componentInstance as unknown as {
        handleOAuthClick(provider: MagicAuthOAuthProvider): void;
      }
    ).handleOAuthClick(OAUTH_PROVIDERS[0]);
    expect(oauthSpy).not.toHaveBeenCalled();
  });

  it('blocks valuesChange, submit, OAuth, modeChange, and forgotPasswordClick when loading is true alone', () => {
    TestBed.configureTestingModule({ imports: [MagicAuthFormComponent] });
    const fixture = TestBed.createComponent(MagicAuthFormComponent);
    const valuesSpy = vi.fn();
    const submitSpy = vi.fn();
    const oauthSpy = vi.fn();
    const modeSpy = vi.fn();
    const forgotSpy = vi.fn();

    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('oauthProviders', OAUTH_PROVIDERS);
    fixture.componentInstance.valuesChange.subscribe(valuesSpy);
    fixture.componentInstance.formSubmitted.subscribe(submitSpy);
    fixture.componentInstance.oauthClick.subscribe(oauthSpy);
    fixture.componentInstance.modeChange.subscribe(modeSpy);
    fixture.componentInstance.forgotPasswordClick.subscribe(forgotSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const emailInput = el.querySelector<HTMLInputElement>('input[name="email"]');
    expect(emailInput?.disabled).toBe(true);
    if (emailInput) {
      emailInput.value = 'during-loading@magic.dev';
      emailInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(valuesSpy).not.toHaveBeenCalled();

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submitSpy).not.toHaveBeenCalled();

    const googleBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Continue with Google'),
    );
    expect(googleBtn?.disabled).toBe(true);
    googleBtn?.click();
    expect(oauthSpy).not.toHaveBeenCalled();

    const forgotBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Forgot password?'),
    );
    expect(forgotBtn?.disabled).toBe(true);
    forgotBtn?.click();
    expect(forgotSpy).not.toHaveBeenCalled();
    expect(modeSpy).not.toHaveBeenCalled();
  });
});
