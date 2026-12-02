import { createRef } from 'react';
import { Text, type View } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MagicAuthOAuthProvider } from '@mono-magic/atomic-design-interfaces';
import { MagicPaperProvider } from '../../theme/paper-theme';
import { MagicAuthForm } from './auth-form';

const OAUTH_PROVIDERS: readonly MagicAuthOAuthProvider[] = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'github', label: 'Continue with GitHub', icon: 'code' },
  { id: 'apple', label: 'Continue with Apple', disabled: true },
];

describe('MagicAuthForm (rn-paper)', () => {
  it('renders sign-in mode by default and submits normalized values', () => {
    const onValuesChange = vi.fn();
    const onSubmit = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicAuthForm
          testId="auth"
          logo="lock"
          subtitle="Enter your credentials to continue"
          onValuesChange={onValuesChange}
          onSubmit={onSubmit}
        />
      </MagicPaperProvider>,
    );

    expect(screen.getByText('Welcome back')).toBeTruthy();
    const emailInput = screen.getByPlaceholderText('you@example.com');
    const passwordInput = screen.getByPlaceholderText('Enter password');

    fireEvent.change(emailInput, { target: { value: 'ada@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'secret123' } });

    fireEvent.click(screen.getByTestId('auth-submit'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'ada@example.com',
        password: 'secret123',
      }),
      'sign-in',
    );
  });

  it('switches modes between sign-in, sign-up, and forgot-password', () => {
    const onModeChange = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicAuthForm
          testId="auth"
          defaultMode="sign-in"
          onModeChange={onModeChange}
        />
      </MagicPaperProvider>,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Sign Up' }));
    expect(onModeChange).toHaveBeenCalledWith('sign-up');
    expect(screen.getByPlaceholderText('Ada Lovelace')).toBeTruthy();
    expect(screen.getByPlaceholderText('Confirm password')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Reset Password' }));
    expect(onModeChange).toHaveBeenCalledWith('forgot-password');
    expect(screen.queryByPlaceholderText('Enter password')).toBeNull();
  });

  it('toggles password visibility and handles forgot password click', () => {
    const onForgotPasswordClick = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicAuthForm
          testId="auth"
          onForgotPasswordClick={onForgotPasswordClick}
        />
      </MagicPaperProvider>,
    );

    fireEvent.click(screen.getByTestId('auth-password-toggle'));
    fireEvent.click(screen.getByTestId('auth-forgot-link'));
    expect(onForgotPasswordClick).toHaveBeenCalledTimes(1);
  });

  it('renders field errors, top-level form error, and status message alerts', () => {
    render(
      <MagicPaperProvider>
        <MagicAuthForm
          testId="auth"
          defaultMode="sign-up"
          errors={{
            form: 'Invalid credentials',
            email: 'Email is required',
            fullName: 'Name is required',
            password: 'Too short',
            confirmPassword: 'Passwords do not match',
            acceptTerms: 'Please accept terms',
          }}
          statusMessage="Check your inbox for verification."
          statusSeverity="success"
        />
      </MagicPaperProvider>,
    );

    expect(screen.getByTestId('auth-form-error')).toBeTruthy();
    expect(screen.getByTestId('auth-status-alert')).toBeTruthy();
    expect(screen.getByText('Invalid credentials')).toBeTruthy();
    expect(screen.getByText('Email is required')).toBeTruthy();
    expect(screen.getByText('Please accept terms')).toBeTruthy();
  });

  it('renders OAuth provider buttons and ignores disabled providers', () => {
    const onOAuthClick = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicAuthForm
          testId="auth"
          oauthProviders={OAUTH_PROVIDERS}
          onOAuthClick={onOAuthClick}
        />
      </MagicPaperProvider>,
    );

    fireEvent.click(screen.getByTestId('auth-oauth-google'));
    expect(onOAuthClick).toHaveBeenCalledWith(OAUTH_PROVIDERS[0]);

    fireEvent.click(screen.getByTestId('auth-oauth-apple'));
    expect(onOAuthClick).toHaveBeenCalledTimes(1);
  });

  it('prevents edits/submission when loading, disabled, or readOnly and forwards ref', () => {
    const ref = createRef<View>();
    const onSubmit = vi.fn();

    render(
      <MagicPaperProvider>
        <MagicAuthForm
          ref={ref}
          testId="auth-ro"
          logo={<Text testID="custom-auth-logo">M</Text>}
          footerSlot={<Text>Need help?</Text>}
          values={{ email: 'locked@example.com' }}
          readOnly
          loading
          onSubmit={onSubmit}
        />
      </MagicPaperProvider>,
    );

    expect(ref.current).toBeTruthy();
    expect(screen.getByTestId('custom-auth-logo')).toBeTruthy();
    expect(screen.getByText('Need help?')).toBeTruthy();

    fireEvent.click(screen.getByTestId('auth-ro-submit'));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
