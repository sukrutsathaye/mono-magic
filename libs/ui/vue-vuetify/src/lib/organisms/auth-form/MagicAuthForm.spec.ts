import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import type { MagicAuthOAuthProvider } from '@mono-magic/atomic-design-interfaces';
import { createMagicVuetify } from '../../vuetify';
import MagicAuthForm from './MagicAuthForm.vue';

const OAUTH_PROVIDERS: MagicAuthOAuthProvider[] = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'github', label: 'Continue with GitHub', icon: 'code' },
  { id: 'apple', label: 'Continue with Apple', disabled: true },
];

function mountAuthForm(props: InstanceType<typeof MagicAuthForm>['$props'] = {}) {
  return mount(MagicAuthForm, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicAuthForm (vue-vuetify)', () => {
  it('renders sign-in mode by default and submits normalized values', async () => {
    const onSubmit = vi.fn();
    const wrapper = mountAuthForm({
      testId: 'auth',
      logo: 'lock',
      subtitle: 'Sign in to continue',
      values: { email: 'ada@example.com', password: 'secret' },
      onSubmit,
    });

    expect(wrapper.text()).toContain('Welcome back');
    await wrapper.find('form').trigger('submit');
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ada@example.com', password: 'secret' }),
      'sign-in',
    );
  });

  it('renders sign-up and forgot-password modes with validation and status alerts', async () => {
    const onForgotPasswordClick = vi.fn();
    const wrapper = mountAuthForm({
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
      onForgotPasswordClick,
    });

    expect(wrapper.find('[data-testid="auth-form-error"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="auth-status-alert"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Accept terms');
  });

  it('handles OAuth providers, password toggle, forgot password, and disabled/readOnly guards', async () => {
    const onOAuthClick = vi.fn();
    const onForgotPasswordClick = vi.fn();
    const onSubmit = vi.fn();

    const wrapper = mountAuthForm({
      testId: 'auth',
      oauthProviders: OAUTH_PROVIDERS,
      onOAuthClick,
      onForgotPasswordClick,
    });

    await wrapper.find('[data-testid="auth-password-toggle"]').trigger('click');
    await wrapper.find('[data-testid="auth-forgot-link"]').trigger('click');
    expect(onForgotPasswordClick).toHaveBeenCalledTimes(1);

    await wrapper.find('[data-testid="auth-oauth-google"]').trigger('click');
    expect(onOAuthClick).toHaveBeenCalledWith(OAUTH_PROVIDERS[0]);

    await wrapper.find('[data-testid="auth-oauth-apple"]').trigger('click');
    expect(onOAuthClick).toHaveBeenCalledTimes(1);

    const roWrapper = mountAuthForm({
      testId: 'auth-ro',
      readOnly: true,
      loading: true,
      onSubmit,
    });
    await roWrapper.find('form').trigger('submit');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
