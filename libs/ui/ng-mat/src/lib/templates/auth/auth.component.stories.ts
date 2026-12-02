import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicAuthTemplateComponent } from './auth.component';

const HIGHLIGHTS = [
  'Read any topic one chapter at a time.',
  'Check your understanding with instant chapter quizzes.',
  'Teachers curate the keywords and questions their class sees.',
];

/**
 * `MagicAuthTemplateComponent` is the sign-in and sign-up page: a brand panel
 * beside the auth form, with a Student/Teacher role picker while signing up.
 */
const meta: Meta<MagicAuthTemplateComponent> = {
  title: 'Templates/Auth',
  component: MagicAuthTemplateComponent,
  tags: ['autodocs', 'snapshot'],
  parameters: { layout: 'fullscreen' },
  args: {
    brandTitle: 'Reflective Learning',
    tagline: 'Read, then reflect: quizzes that follow every chapter.',
    highlights: HIGHLIGHTS,
    defaultMode: 'sign-in',
    form: {
      availableModes: ['sign-in', 'sign-up', 'forgot-password'],
      showTermsCheckbox: false,
    },
    showRolePicker: true,
    defaultRole: 'student',
    modeChange: fn(),
    roleChange: fn(),
    submitted: fn(),
    oauthClick: fn(),
    forgotPasswordClick: fn(),
  },
  argTypes: {
    brandTitle: { control: 'text', table: { category: 'Content' } },
    tagline: { control: 'text', table: { category: 'Content' } },
    highlights: { control: 'object', table: { category: 'Content' } },
    mode: {
      control: 'select',
      options: [undefined, 'sign-in', 'sign-up', 'forgot-password'],
      table: { category: 'State' },
    },
    defaultMode: {
      control: 'select',
      options: ['sign-in', 'sign-up', 'forgot-password'],
      table: { category: 'State' },
    },
    form: { control: 'object', table: { category: 'Content' } },
    roles: { control: 'object', table: { category: 'Content' } },
    role: { control: 'select', options: [undefined, 'student', 'teacher'], table: { category: 'State' } },
    defaultRole: { control: 'inline-radio', options: ['student', 'teacher'], table: { category: 'State' } },
    showRolePicker: { control: 'boolean', table: { category: 'Behavior' } },
    modeChange: { action: 'modeChange', table: { category: 'Events' } },
    roleChange: { action: 'roleChange', table: { category: 'Events' } },
    submitted: { action: 'submitted', table: { category: 'Events' } },
    oauthClick: { action: 'oauthClick', table: { category: 'Events' } },
    forgotPasswordClick: { action: 'forgotPasswordClick', table: { category: 'Events' } },
  },
};

export default meta;
type Story = StoryObj<MagicAuthTemplateComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Reflective Learning' })).toBeTruthy();
    await expect(canvas.queryByText('I am a')).toBeNull();
  },
};

export const Variants: Story = {
  args: {
    defaultMode: 'sign-up',
    defaultRole: 'teacher',
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('I am a')).toBeTruthy();
    await userEvent.click(canvas.getByRole('radio', { name: 'Student' }));
    await expect(args.roleChange).toHaveBeenCalledWith('student');
  },
};

export const SizesAndColors: Story = {
  args: {
    defaultMode: 'sign-up',
    form: { availableModes: ['sign-in', 'sign-up'], size: 'sm', color: 'tertiary', showTermsCheckbox: false },
  },
};

export const DisabledAndLoading: Story = {
  args: {
    defaultMode: 'sign-up',
    form: { availableModes: ['sign-in', 'sign-up'], loading: true, showTermsCheckbox: false },
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    highlights: [],
    tagline: undefined,
    form: {
      availableModes: ['sign-in'],
      values: { email: 'ada@example' },
      errors: { email: 'Enter a valid email address.' },
      statusMessage: 'Invalid login credentials.',
      statusSeverity: 'error',
      showRememberMe: false,
    },
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    defaultMode: 'sign-up',
    roles: [
      { value: 'student', label: 'Learner', description: 'Study topics at your own pace.' },
      { value: 'teacher', label: 'Educator', description: 'Prepare topics for a class.' },
    ],
    form: {
      title: 'Join your class',
      availableModes: ['sign-in', 'sign-up'],
      oauthProviders: [{ id: 'google', label: 'Google', icon: 'login' }],
      showTermsCheckbox: false,
    },
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    defaultMode: 'sign-up',
    form: { availableModes: ['sign-in', 'sign-up'], color: 'secondary', showTermsCheckbox: false },
  },
};
