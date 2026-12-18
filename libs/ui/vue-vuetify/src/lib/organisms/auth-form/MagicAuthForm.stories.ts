import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicAuthFormMode,
  MagicAuthFormValues,
  MagicAuthOAuthProvider,
} from '@mono-magic/atomic-design-interfaces';
import MagicChip from '../../atoms/chip/MagicChip.vue';
import MagicAuthForm from './MagicAuthForm.vue';

const DEFAULT_OAUTH: MagicAuthOAuthProvider[] = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'github', label: 'Continue with GitHub' },
];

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
type Story = StoryObj<typeof MagicAuthForm>;

export const Default: Story = {
  render: (args) => ({
    components: { MagicAuthForm },
    setup() {
      const mode = ref<MagicAuthFormMode>(args.defaultMode ?? 'sign-in');
      const values = ref<MagicAuthFormValues>({ email: '' });
      return { args, mode, values };
    },
    template: `
      <MagicAuthForm
        v-bind="args"
        v-model:mode="mode"
        v-model:values="values"
      />
    `,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const emailInput = canvas.getByPlaceholderText('you@example.com');
    await userEvent.type(emailInput, 'ada@monomagic.dev');
    await userEvent.click(canvas.getByRole('button', { name: 'Sign In' }));
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ada@monomagic.dev' }),
      'sign-in',
    );
  },
};

export const Variants: Story = {
  render: (args) => ({
    components: { MagicAuthForm },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicAuthForm v-bind="args" mode="sign-in" :available-modes="['sign-in']" :oauth-providers="[]" title="Sign In" />
        <MagicAuthForm v-bind="args" mode="sign-up" :available-modes="['sign-up']" :oauth-providers="[]" title="Sign Up" />
        <MagicAuthForm v-bind="args" mode="forgot-password" :available-modes="['forgot-password']" :oauth-providers="[]" title="Forgot Password" />
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: (args) => ({
    components: { MagicAuthForm },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicAuthForm v-bind="args" size="sm" color="secondary" :available-modes="['sign-in']" :oauth-providers="[]" title="Small Secondary" />
        <MagicAuthForm v-bind="args" size="lg" color="tertiary" :available-modes="['sign-in']" :oauth-providers="[]" title="Large Tertiary" />
      </div>
    `,
  }),
};

export const DisabledAndLoading: Story = {
  render: (args) => ({
    components: { MagicAuthForm },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicAuthForm v-bind="args" :disabled="true" :available-modes="['sign-in']" :oauth-providers="[]" title="Disabled Form" />
        <MagicAuthForm v-bind="args" :loading="true" :available-modes="['sign-in']" :oauth-providers="[]" title="Loading Form" />
        <MagicAuthForm v-bind="args" :read-only="true" :values="{ email: 'ada@monomagic.dev', password: '••••••••' }" :available-modes="['sign-in']" :oauth-providers="[]" title="Read-Only Form" />
      </div>
    `,
  }),
};

export const ErrorAndEdgeCases: Story = {
  render: (args) => ({
    components: { MagicAuthForm },
    setup: () => ({
      args,
      formErrors: {
        form: 'Unable to create account. Please review the highlighted fields.',
        fullName: 'Full name is required.',
        email: 'Enter a valid email address.',
        password: 'Password must be at least 12 characters.',
        confirmPassword: 'Passwords do not match.',
        acceptTerms: 'You must accept the Terms of Service.',
      },
    }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicAuthForm v-bind="args" mode="sign-up" :available-modes="['sign-up']" :oauth-providers="[]" :errors="formErrors" />
        <MagicAuthForm v-bind="args" mode="forgot-password" :available-modes="['forgot-password']" :oauth-providers="[]" status-message="Password reset link sent to ada@monomagic.dev." status-severity="success" />
      </div>
    `,
  }),
};

export const CustomSlotsAndComposition: Story = {
  render: (args) => ({
    components: { MagicAuthForm, MagicChip },
    setup: () => ({ args }),
    template: `
      <MagicAuthForm v-bind="args" :elevated="false">
        <template #logo>
          <MagicChip :chips="[{ id: 'sso', label: 'ENTERPRISE SSO' }]" color="primary" size="xs" />
        </template>
        <template #footer>
          <div class="text-caption text-medium-emphasis text-center">
            Protected by hardware-backed WebAuthn & OIDC.
          </div>
        </template>
      </MagicAuthForm>
    `,
  }),
};

export const DarkTheme: Story = {
  render: (args) => ({
    components: { MagicAuthForm },
    setup: () => ({ args }),
    template: `
      <v-theme-provider theme="dark-theme" with-background class="pa-4">
        <MagicAuthForm v-bind="args" />
      </v-theme-provider>
    `,
  }),
};
