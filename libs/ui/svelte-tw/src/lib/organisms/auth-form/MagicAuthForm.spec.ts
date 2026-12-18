import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import type { MagicAuthOAuthProvider } from '@mono-magic/atomic-design-interfaces';
import MagicAuthForm from './MagicAuthForm.svelte';

const OAUTH_PROVIDERS: MagicAuthOAuthProvider[] = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'github', label: 'Continue with GitHub', icon: '💻' },
  { id: 'apple', label: 'Continue with Apple', disabled: true },
];

describe('MagicAuthForm (svelte-tw)', () => {
  it('renders sign-in mode by default and submits normalized values', async () => {
    const onSubmit = vi.fn();
    render(MagicAuthForm, {
      props: {
        testId: 'auth',
        logo: '🔐',
        subtitle: 'Sign in to continue',
        values: { email: 'ada@example.com', password: 'secret' },
        onSubmit,
      },
    });

    expect(screen.getByText('Welcome back')).toBeTruthy();
    await fireEvent.click(screen.getByTestId('auth-submit'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ada@example.com', password: 'secret' }),
      'sign-in',
    );
  });

  it('switches modes and renders field errors, form error, and status alerts', async () => {
    const onModeChange = vi.fn();
    render(MagicAuthForm, {
      props: {
        testId: 'auth',
        defaultMode: 'sign-up',
        errors: {
          form: 'Invalid credentials',
          email: 'Email is required',
          fullName: 'Name is required',
          password: 'Too short',
          confirmPassword: 'Mismatch',
          acceptTerms: 'Accept terms',
        },
        statusMessage: 'Verification sent.',
        statusSeverity: 'success',
        onModeChange,
      },
    });

    expect(screen.getByTestId('auth-form-error')).toBeTruthy();
    expect(screen.getByTestId('auth-status-alert')).toBeTruthy();
    expect(screen.getByText('Accept terms')).toBeTruthy();

    await fireEvent.click(screen.getByRole('tab', { name: 'Reset Password' }));
    expect(onModeChange).toHaveBeenCalledWith('forgot-password');
  });

  it('handles OAuth providers, password toggle, forgot password, and readOnly/loading guards', async () => {
    const onOAuthClick = vi.fn();
    const onForgotPasswordClick = vi.fn();
    const onSubmit = vi.fn();

    render(MagicAuthForm, {
      props: {
        testId: 'auth',
        oauthProviders: OAUTH_PROVIDERS,
        onOAuthClick,
        onForgotPasswordClick,
      },
    });

    await fireEvent.click(screen.getByTestId('auth-password-toggle'));
    await fireEvent.click(screen.getByTestId('auth-forgot-link'));
    expect(onForgotPasswordClick).toHaveBeenCalledTimes(1);

    await fireEvent.click(screen.getByTestId('auth-oauth-google'));
    expect(onOAuthClick).toHaveBeenCalledWith(OAUTH_PROVIDERS[0]);

    await fireEvent.click(screen.getByTestId('auth-oauth-apple'));
    expect(onOAuthClick).toHaveBeenCalledTimes(1);

    render(MagicAuthForm, {
      props: {
        testId: 'auth-ro',
        readOnly: true,
        loading: true,
        onSubmit,
      },
    });
    await fireEvent.click(screen.getByTestId('auth-ro-submit'));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
