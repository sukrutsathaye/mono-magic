import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
} from '@mono-magic/atomic-design-interfaces';
import { MagicChip } from '../../atoms/chip/chip';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicAuthForm, type MagicAuthFormProps } from './auth-form';

const DEFAULT_OAUTH: readonly MagicAuthOAuthProvider[] = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'github', label: 'Continue with GitHub' },
];

function StatefulAuthFormDemo(args: MagicAuthFormProps) {
  const [mode, setMode] = useState<MagicAuthFormMode>(
    args.mode ?? args.defaultMode ?? 'sign-in',
  );
  const [values, setValues] = useState<MagicAuthFormValues>({
    email: args.values?.email ?? '',
    password: args.values?.password ?? '',
    confirmPassword: args.values?.confirmPassword ?? '',
    fullName: args.values?.fullName ?? '',
    rememberMe: args.values?.rememberMe ?? false,
    acceptTerms: args.values?.acceptTerms ?? false,
  });

  return (
    <MagicAuthForm
      {...args}
      mode={mode}
      values={values}
      onModeChange={(next) => {
        setMode(next);
        args.onModeChange?.(next);
      }}
      onValuesChange={(next) => {
        setValues(next);
        args.onValuesChange?.(next);
      }}
    />
  );
}

/**
 * `MagicAuthForm` is the Material 3 authentication organism supporting
 * Sign-In, Sign-Up, Forgot Password, OAuth providers, and field/form validation.
 */
const meta: Meta<typeof MagicAuthForm> = {
  title: 'Organisms/AuthForm',
  component: MagicAuthForm,
  tags: ['autodocs', 'snapshot'],
  args: {
    defaultMode: 'sign-in',
    availableModes: ['sign-in', 'sign-up', 'forgot-password'],
    subtitle: 'Sign in to access your mono-magic workspace',
    logo: 'auto_awesome',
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
      options: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'neutral',
      ],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    elevated: { control: 'boolean', table: { category: 'Appearance' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    readOnly: { control: 'boolean', table: { category: 'State' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicAuthForm>;

export const Default: Story = {
  render: (args) => <StatefulAuthFormDemo {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const emailInput = canvas.getByPlaceholderText('you@example.com');
    await userEvent.type(emailInput, 'ada@monomagic.dev');
    const submitBtn = canvas.getByRole('button', { name: 'Sign In' });
    await userEvent.click(submitBtn);
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ada@monomagic.dev' }),
      'sign-in',
    );
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicAuthForm
        {...args}
        mode="sign-in"
        availableModes={['sign-in']}
        oauthProviders={[]}
        title="Sign In"
      />
      <MagicAuthForm
        {...args}
        mode="sign-up"
        availableModes={['sign-up']}
        oauthProviders={[]}
        title="Sign Up"
      />
      <MagicAuthForm
        {...args}
        mode="forgot-password"
        availableModes={['forgot-password']}
        oauthProviders={[]}
        title="Forgot Password"
      />
    </Stack>
  ),
};

export const SizesAndColors: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicAuthForm
        {...args}
        size="sm"
        color="secondary"
        availableModes={['sign-in']}
        oauthProviders={[]}
        title="Small Secondary"
      />
      <MagicAuthForm
        {...args}
        size="lg"
        color="tertiary"
        availableModes={['sign-in']}
        oauthProviders={[]}
        title="Large Tertiary"
      />
    </Stack>
  ),
};

export const DisabledAndLoading: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicAuthForm
        {...args}
        disabled
        availableModes={['sign-in']}
        oauthProviders={[]}
        title="Disabled Form"
      />
      <MagicAuthForm
        {...args}
        loading
        availableModes={['sign-in']}
        oauthProviders={[]}
        title="Loading Form"
      />
      <MagicAuthForm
        {...args}
        readOnly
        values={{ email: 'ada@monomagic.dev', password: '••••••••' }}
        availableModes={['sign-in']}
        oauthProviders={[]}
        title="Read-Only Form"
      />
    </Stack>
  ),
};

export const ErrorAndEdgeCases: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicAuthForm
        {...args}
        mode="sign-up"
        availableModes={['sign-up']}
        oauthProviders={[]}
        errors={{
          form: 'Unable to create account. Please review the highlighted fields.',
          fullName: 'Full name is required.',
          email: 'Enter a valid email address.',
          password: 'Password must be at least 12 characters.',
          confirmPassword: 'Passwords do not match.',
          acceptTerms: 'You must accept the Terms of Service.',
        }}
      />
      <MagicAuthForm
        {...args}
        mode="forgot-password"
        availableModes={['forgot-password']}
        oauthProviders={[]}
        statusMessage="Password reset link sent to ada@monomagic.dev."
        statusSeverity="success"
      />
    </Stack>
  ),
};

export const CustomSlotsAndComposition: Story = {
  render: (args) => (
    <MagicAuthForm
      {...args}
      elevated={false}
      logo={<MagicChip chips={[{ id: 'sso', label: 'ENTERPRISE SSO' }]} color="primary" size="xs" />}
      footerSlot={
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: 'center' }}
        >
          Protected by hardware-backed WebAuthn & OIDC.
        </Typography>
      }
    />
  ),
};

export const DarkTheme: Story = {
  render: (args) => (
    <MagicMuiThemeProvider palette="dark-theme">
      <Box sx={{ p: 3, bgcolor: 'background.default' }}>
        <StatefulAuthFormDemo {...args} />
      </Box>
    </MagicMuiThemeProvider>
  ),
};
