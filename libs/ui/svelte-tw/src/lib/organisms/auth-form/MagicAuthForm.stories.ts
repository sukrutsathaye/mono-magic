import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicAuthOAuthProvider } from '@mono-magic/atomic-design-interfaces';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicAuthForm from './MagicAuthForm.svelte';

const DEFAULT_OAUTH: MagicAuthOAuthProvider[] = [
  { id: 'google', label: 'Continue with Google', icon: 'G' },
  { id: 'github', label: 'Continue with GitHub', icon: '💻' },
];

const meta: Meta<typeof MagicAuthForm> = {
  title: 'Organisms/AuthForm',
  component: MagicAuthForm,
  tags: ['autodocs', 'snapshot'],
  args: {
    testId: 'magic-auth-form',
    defaultMode: 'sign-in',
    availableModes: ['sign-in', 'sign-up', 'forgot-password'],
    subtitle: 'Sign in to access your mono-magic workspace',
    logo: '✨',
    oauthProviders: DEFAULT_OAUTH,
    showRememberMe: true,
    showTermsCheckbox: true,
    showPasswordToggle: true,
    elevated: true,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    readOnly: false,
    onModeChange: fn(),
    onValuesChange: fn(),
    onSubmit: fn(),
    onOAuthClick: fn(),
    onForgotPasswordClick: fn(),
  },
  argTypes: {
    defaultMode: {
      control: 'select',
      options: ['sign-in', 'sign-up', 'forgot-password'],
      table: { category: 'State' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const emailInput = canvas.getByPlaceholderText('you@example.com');
    await userEvent.type(emailInput, 'ada@monomagic.dev');
    await userEvent.click(canvas.getByTestId('magic-auth-form-submit'));
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ada@monomagic.dev' }),
      'sign-in',
    );
  },
};

export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAuthForm,
      layout: 'row',
      items: [
        {
          label: 'Sign In',
          props: {
            testId: 'auth-signin',
            mode: 'sign-in',
            availableModes: ['sign-in'],
            title: 'Sign In',
          },
        },
        {
          label: 'Sign Up',
          props: {
            testId: 'auth-signup',
            mode: 'sign-up',
            availableModes: ['sign-up'],
            title: 'Sign Up',
          },
        },
        {
          label: 'Forgot Password',
          props: {
            testId: 'auth-forgot',
            mode: 'forgot-password',
            availableModes: ['forgot-password'],
            title: 'Forgot Password',
          },
        },
      ],
    },
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAuthForm,
      layout: 'row',
      items: [
        {
          label: 'Small Secondary',
          props: {
            testId: 'auth-sm',
            size: 'sm',
            color: 'secondary',
            availableModes: ['sign-in'],
            title: 'Small Secondary',
          },
        },
        {
          label: 'Large Tertiary',
          props: {
            testId: 'auth-lg',
            size: 'lg',
            color: 'tertiary',
            availableModes: ['sign-in'],
            title: 'Large Tertiary',
          },
        },
      ],
    },
  }),
};

export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAuthForm,
      layout: 'row',
      items: [
        {
          label: 'Disabled',
          props: {
            testId: 'auth-disabled',
            disabled: true,
            availableModes: ['sign-in'],
            title: 'Disabled Form',
          },
        },
        {
          label: 'Loading',
          props: {
            testId: 'auth-loading',
            loading: true,
            availableModes: ['sign-in'],
            title: 'Loading Form',
          },
        },
        {
          label: 'Read-Only',
          props: {
            testId: 'auth-ro',
            readOnly: true,
            values: { email: 'ada@monomagic.dev', password: '••••••••' },
            availableModes: ['sign-in'],
            title: 'Read-Only Form',
          },
        },
      ],
    },
  }),
};

export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAuthForm,
      layout: 'row',
      items: [
        {
          label: 'Validation Errors',
          props: {
            testId: 'auth-errors',
            mode: 'sign-up',
            availableModes: ['sign-up'],
            errors: {
              form: 'Unable to create account. Review highlighted fields.',
              fullName: 'Full name is required.',
              email: 'Enter a valid email address.',
              password: 'At least 12 characters required.',
              confirmPassword: 'Passwords do not match.',
              acceptTerms: 'Accept the Terms of Service.',
            },
          },
        },
        {
          label: 'Status Alert',
          props: {
            testId: 'auth-status',
            mode: 'forgot-password',
            availableModes: ['forgot-password'],
            statusMessage: 'Password reset link sent to ada@monomagic.dev.',
            statusSeverity: 'success',
          },
        },
      ],
    },
  }),
};

export const CustomSlotsAndComposition: Story = {
  args: {
    elevated: false,
    logoSlot: createRawSnippet(() => ({
      render: () => `<span style="padding:2px 8px;border-radius:999px;background:#1976d2;color:#fff;font-size:10px;font-weight:700;">ENTERPRISE SSO</span>`,
    })),
    footerSlot: createRawSnippet(() => ({
      render: () => `<div style="text-align:center;font-size:12px;opacity:0.7;">Protected by hardware-backed WebAuthn & OIDC.</div>`,
    })),
  },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  args: {
    testId: 'auth-dark',
  },
};
