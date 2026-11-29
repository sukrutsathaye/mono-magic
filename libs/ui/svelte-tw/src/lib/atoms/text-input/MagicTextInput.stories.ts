import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicTextInput from './MagicTextInput.svelte';
import TextInputStoryDemo from './TextInputStoryDemo.svelte';

/**
 * `MagicTextInput` implements Material 3 `outlined` and `filled` text fields using
 * accessible native `<label>` + `<input>` elements, Svelte 5 `$bindable()` state, and
 * Tailwind CSS v4 semantic tokens.
 *
 * - **Variants & Sizes**: Bordered `outlined` and bottom-accented `filled` treatments across `xs`..`xl` sizes.
 * - **Input Types**: `text`, `email`, `password`, `search`, `tel`, `url`, and `number` with `minLength`/`maxLength`/`autocomplete` constraints.
 * - **Validation & Assistive Copy**: Automatic `aria-invalid` and `aria-describedby` wiring linking `helperText` or `role="alert"` `errorText`.
 * - **References**:
 *   - [Material 3 Text Fields](https://m3.material.io/components/text-fields/overview)
 *   - [Svelte 5 Bindable Inputs](https://svelte.dev/docs/svelte/bind)
 */
const meta: Meta<typeof MagicTextInput> = {
  title: 'Atoms/TextInput',
  component: MagicTextInput,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicTextInput` pairs accessible `<label>` and `<input>` primitives with Material 3 `outlined`/`filled` chrome, `$bindable()` string values, helper descriptions, and live `role="alert"` validation errors.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible field label linked via `for={inputId}`.',
      table: { category: 'Content' },
    },
    value: {
      control: 'text',
      description: 'Controlled or `$bindable()` input string value.',
      table: { category: 'State' },
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder hint displayed when `value` is empty.',
      table: { category: 'Content' },
    },
    helperText: {
      control: 'text',
      description: 'Assistive caption rendered below the input when `errorText` is absent.',
      table: { category: 'Content' },
    },
    errorText: {
      control: 'text',
      description: 'Validation error message rendered with `role="alert"` and `aria-invalid="true"`.',
      table: { category: 'State' },
    },
    variant: {
      control: 'select',
      options: ['outlined', 'filled'],
      description: 'Material 3 container style (`outlined` border box vs `filled` tonal surface).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset scaling input height, padding, and text.',
      table: { category: 'Appearance' },
    },
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'],
      description: 'Native HTML `<input>` type.',
      table: { category: 'Behavior' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the input required and appends a semantic `*` indicator to the label.',
      table: { category: 'Behavior' },
    },
    readOnly: {
      control: 'boolean',
      description: 'Prevents editing while keeping the value selectable and focusable.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables focus and input entry.',
      table: { category: 'State' },
    },
    name: {
      control: 'text',
      description: 'Form field `name` attribute.',
      table: { category: 'Behavior' },
    },
    autocomplete: {
      control: 'text',
      description: 'Browser autofill hint token.',
      table: { category: 'Behavior' },
    },
    minLength: {
      control: 'number',
      description: 'Minimum character length (`minlength`).',
      table: { category: 'Behavior' },
    },
    maxLength: {
      control: 'number',
      description: 'Maximum character length (`maxlength`).',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional explicit `id` for the `<input>` element.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-text-input` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override on the `<input>` element.',
      table: { category: 'Accessibility' },
    },
    oninput: {
      action: 'oninput',
      description: 'Invoked on every keystroke with the current string value.',
      table: { category: 'Events' },
    },
    onchange: {
      action: 'onchange',
      description: 'Invoked when the input value is committed on blur/Enter.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Email address',
    value: '',
    placeholder: 'dev@mono-magic.dev',
    helperText: 'Use your workspace email.',
    variant: 'outlined',
    size: 'md',
    type: 'email',
    required: false,
    readOnly: false,
    disabled: false,
    oninput: fn(),
    onchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls with automated typing spy verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Email address' });
    await expect(input).toBeEnabled();
    await userEvent.type(input, 'ada@magic.dev');
    await expect(args.oninput).toHaveBeenLastCalledWith('ada@magic.dev');
  },
};

/**
 * Side-by-side comparison of `outlined` vs `filled` variants, required fields, helper text, and input `type` modes.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTextInput,
      layout: 'grid',
      items: [
        {
          label: 'Outlined With Helper Text',
          props: {
            testId: 'ti-var-outlined',
            label: 'Workspace Slug',
            placeholder: 'mono-magic',
            helperText: 'Lowercase letters and hyphens only.',
            variant: 'outlined',
          },
        },
        {
          label: 'Filled Required Field',
          props: {
            testId: 'ti-var-filled',
            label: 'Organization Name',
            value: 'Mono Magic Labs',
            variant: 'filled',
            required: true,
          },
        },
        {
          label: 'Password Input',
          props: {
            testId: 'ti-var-pwd',
            label: 'API Secret',
            type: 'password',
            value: 'hunter2secret',
            variant: 'outlined',
          },
        },
        {
          label: 'Search Input (Filled)',
          props: {
            testId: 'ti-var-search',
            label: 'Search Components',
            type: 'search',
            placeholder: 'Filter atoms...',
            variant: 'filled',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) across `outlined`, `filled`, and semantic error border treatments.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTextInput,
      layout: 'grid',
      items: [
        { props: { testId: 'ti-xs', label: 'Extra Small (XS)', size: 'xs', value: 'Compact xs' } },
        { props: { testId: 'ti-sm', label: 'Small (SM)', size: 'sm', value: 'Compact sm' } },
        { props: { testId: 'ti-md', label: 'Medium (MD)', size: 'md', value: 'Standard md' } },
        { props: { testId: 'ti-lg', label: 'Large (LG)', size: 'lg', value: 'Spacious lg' } },
        { props: { testId: 'ti-xl', label: 'Extra Large (XL)', size: 'xl', value: 'Hero xl' } },
        {
          props: {
            testId: 'ti-err-color',
            label: 'Semantic Error State',
            variant: 'filled',
            value: 'invalid@',
            errorText: 'Semantic error border & alert caption',
          },
        },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 validated form exercising live email and length validation rules.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: TextInputStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const emailInput = canvas.getByTestId('demo-email-input');
    await userEvent.type(emailInput, 'ada@magic.dev');
    await expect(canvas.getByTestId('input-demo-status')).toHaveTextContent(
      'Email: ada@magic.dev | Code: ab',
    );
    const codeInput = canvas.getByTestId('demo-code-input');
    await userEvent.type(codeInput, 'c');
    await expect(canvas.queryByTestId('demo-code-error')).toBeNull();
  },
};

/**
 * Showcases `disabled` and `readOnly` states across both `outlined` and `filled` containers.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTextInput,
      layout: 'grid',
      items: [
        {
          label: 'Disabled Outlined',
          props: {
            testId: 'ti-dis-out',
            label: 'Provisioned Region',
            value: 'us-east-1',
            disabled: true,
          },
        },
        {
          label: 'Disabled Filled',
          props: {
            testId: 'ti-dis-fill',
            label: 'Billing Account',
            value: 'acct_locked_01',
            variant: 'filled',
            disabled: true,
          },
        },
        {
          label: 'Read-Only API Key (Outlined)',
          props: {
            testId: 'ti-ro-out',
            label: 'Public Publishable Key',
            value: 'pk_live_mono_magic_98a7bc',
            readOnly: true,
            helperText: 'Safe to embed in client bundles.',
          },
        },
        {
          label: 'Read-Only Audit ID (Filled)',
          props: {
            testId: 'ti-ro-fill',
            label: 'Immutable Trace ID',
            value: 'trc_01J9Z8K2M4',
            variant: 'filled',
            readOnly: true,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `errorText` overriding `helperText`, character length constraints, required empty fields, and long values.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTextInput,
      layout: 'grid',
      items: [
        {
          label: 'Validation Error Overriding Helper Text',
          props: {
            testId: 'ti-edge-err',
            label: 'Project Key',
            value: 'a!',
            required: true,
            helperText: '3–12 alphanumeric characters',
            errorText: 'Project key must contain at least 3 alphanumeric characters.',
          },
        },
        {
          label: 'Filled Required Error',
          props: {
            testId: 'ti-edge-fill-err',
            label: 'Webhook Callback URL',
            type: 'url',
            variant: 'filled',
            value: 'http://insecure.local',
            required: true,
            errorText: 'Webhook endpoints must use https://.',
          },
        },
        {
          label: 'Length-Constrained Handle (minLength=3, maxLength=16)',
          props: {
            testId: 'ti-edge-len',
            label: 'Developer Handle',
            value: 'ada_lovelace',
            minLength: 3,
            maxLength: 16,
            helperText: '3 to 16 characters maximum.',
          },
        },
        {
          label: 'Long Token Overflow Resilience',
          props: {
            testId: 'ti-edge-long',
            label: 'OIDC Discovery Endpoint URL',
            type: 'url',
            value: 'https://auth.enterprise.mono-magic.example/realms/production/.well-known/openid-configuration',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises specialized form field compositions (`url`, `tel`, `number`, `autocomplete`, and `name` bindings).
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTextInput,
      layout: 'grid',
      items: [
        {
          label: 'Numeric Port Configuration',
          props: {
            testId: 'ti-comp-port',
            name: 'port',
            label: 'Service Port',
            type: 'number',
            value: '8080',
            helperText: 'TCP port between 1024 and 65535.',
          },
        },
        {
          label: 'On-Call Phone With Autocomplete',
          props: {
            testId: 'ti-comp-tel',
            name: 'phone',
            label: 'On-Call SMS Number',
            type: 'tel',
            autocomplete: 'tel',
            placeholder: '+1 (555) 019-2834',
            variant: 'filled',
          },
        },
      ],
    },
  }),
};

/**
 * Verifies field surfaces, borders, helper text, and alert error legibility under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTextInput,
      layout: 'grid',
      items: [
        {
          props: {
            testId: 'dark-ti-out',
            label: 'Outlined Field',
            value: 'svelte@mono-magic.dev',
            helperText: 'Primary workspace contact',
          },
        },
        {
          props: {
            testId: 'dark-ti-fill',
            label: 'Filled Field',
            variant: 'filled',
            value: 'Production Cluster',
          },
        },
        {
          props: {
            testId: 'dark-ti-err',
            label: 'Invalid Input',
            value: 'bad-token',
            errorText: 'Token signature expired',
            required: true,
          },
        },
        {
          props: {
            testId: 'dark-ti-ro',
            label: 'Read-Only Digest',
            value: 'sha256:4f8a9c12e0',
            readOnly: true,
          },
        },
      ],
    },
  }),
};
