import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicAuthOAuthProvider } from '@mono-magic/atomic-design-interfaces';
import { MagicAuthFormComponent } from './auth-form.component';

const OAUTH_PROVIDERS: readonly MagicAuthOAuthProvider[] = [
  { id: 'google', label: 'Continue with Google', icon: 'mail' },
  { id: 'github', label: 'Continue with GitHub', icon: 'code' },
];

/**
 * `MagicAuthFormComponent` is the Material 3 authentication organism composing
 * `MagicCardComponent`, `MagicTabsComponent`, `MagicFormFieldComponent`,
 * `MagicTextInputComponent`, `MagicCheckBoxComponent`, `MagicButtonComponent`,
 * and `MagicAlertComponent`.
 */
const meta: Meta<MagicAuthFormComponent> = {
  title: 'Organisms/AuthForm',
  component: MagicAuthFormComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    defaultMode: 'sign-in',
    logo: 'lock',
    subtitle: 'Sign in to access your mono-magic workspace',
    oauthProviders: OAUTH_PROVIDERS,
    showRememberMe: true,
    showTermsCheckbox: true,
    showPasswordToggle: true,
    elevated: true,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    readOnly: false,
    modeChange: fn(),
    valuesChange: fn(),
    formSubmitted: fn(),
    oauthClick: fn(),
    forgotPasswordClick: fn(),
  },
  argTypes: {
    mode: {
      control: 'select',
      options: ['sign-in', 'sign-up', 'forgot-password'],
      table: { category: 'State' },
    },
    defaultMode: {
      control: 'select',
      options: ['sign-in', 'sign-up', 'forgot-password'],
      table: { category: 'State' },
    },
    title: { control: 'text', table: { category: 'Content' } },
    subtitle: { control: 'text', table: { category: 'Content' } },
    logo: { control: 'text', table: { category: 'Content' } },
    statusMessage: { control: 'text', table: { category: 'Content' } },
    statusSeverity: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      table: { category: 'Appearance' },
    },
    showRememberMe: { control: 'boolean', table: { category: 'Behavior' } },
    showTermsCheckbox: { control: 'boolean', table: { category: 'Behavior' } },
    showPasswordToggle: { control: 'boolean', table: { category: 'Behavior' } },
    elevated: { control: 'boolean', table: { category: 'Appearance' } },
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
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    readOnly: { control: 'boolean', table: { category: 'State' } },
    modeChange: { action: 'modeChange', table: { category: 'Events' } },
    valuesChange: { action: 'valuesChange', table: { category: 'Events' } },
    formSubmitted: { action: 'formSubmitted', table: { category: 'Events' } },
    oauthClick: { action: 'oauthClick', table: { category: 'Events' } },
    forgotPasswordClick: {
      action: 'forgotPasswordClick',
      table: { category: 'Events' },
    },
  },
};

export default meta;
type Story = StoryObj<MagicAuthFormComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvasElement.querySelector<HTMLInputElement>(
      'input[name="email"]',
    );
    const password = canvasElement.querySelector<HTMLInputElement>(
      'input[name="password"]',
    );
    await expect(email).toBeTruthy();
    await expect(password).toBeTruthy();

    if (email && password) {
      await userEvent.type(email, 'ada@magic.dev');
      await userEvent.type(password, 'magic-pass');
    }
    await userEvent.click(canvas.getByRole('button', { name: 'Sign In' }));

    await expect(args.formSubmitted).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'sign-in',
        values: expect.objectContaining({ email: 'ada@magic.dev' }),
      }),
    );
  },
};

export const Variants: Story = {
  args: {
    defaultMode: 'sign-up',
    elevated: false,
    subtitle: 'Create a free developer account',
  },
};

export const SizesAndColors: Story = {
  args: {
    defaultMode: 'forgot-password',
    size: 'sm',
    color: 'secondary',
    statusMessage: 'Enter your email and we will send a recovery link.',
    statusSeverity: 'info',
  },
};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    loading: true,
    values: { email: 'ada@magic.dev' },
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const submitBtn = canvas.getByRole('button', { name: 'Sign In' });
    await expect(submitBtn).toBeDisabled();
    await expect(args.formSubmitted).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    defaultMode: 'sign-in',
    values: { email: 'invalid-email' },
    errors: {
      form: 'Invalid email or password. Please try again.',
      email: 'Please enter a valid email address.',
      password: 'Password must be at least 8 characters.',
    },
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    defaultMode: 'sign-up',
    title: 'Join mono-magic',
    submitLabel: 'Start Building',
    termsLabel: 'I accept the Workspace Terms & Privacy Policy',
    statusMessage: 'Invite code verified!',
    statusSeverity: 'success',
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    defaultMode: 'sign-in',
    color: 'tertiary',
  },
};
