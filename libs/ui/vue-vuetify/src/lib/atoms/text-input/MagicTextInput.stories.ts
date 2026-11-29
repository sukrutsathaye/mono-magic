import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicTextInput from './MagicTextInput.vue';

/**
 * `MagicTextInput` wraps Vuetify 3's `v-text-field` behind the Material 3
 * `TextInputAtomProps` contract with `v-model` two-way binding, outlined/filled
 * variants, density scaling (`xs`..`xl`), clearable action, validation messages,
 * and leading/trailing MDI icons.
 *
 * - **Variants**: `outlined`, `filled`.
 * - **Input Types**: `text`, `email`, `password`, `search`, `tel`, `url`, `number`.
 * - **References**:
 *   - [Material 3 Text Fields](https://m3.material.io/components/text-fields/overview)
 *   - [Vuetify 3 Text Fields (`v-text-field`)](https://vuetifyjs.com/en/components/text-fields/)
 */
const meta: Meta<typeof MagicTextInput> = {
  title: 'Atoms/TextInput',
  component: MagicTextInput,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicTextInput` provides a Material 3 text input built on Vuetify 3 `v-text-field`, supporting `v-model`, helper and error text, length constraints, clearable controls, and inner MDI icons.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Floating field label.',
      table: { category: 'Content' },
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder hint shown when the input is empty.',
      table: { category: 'Content' },
    },
    helperText: {
      control: 'text',
      description: 'Persistent helper guidance rendered below the field.',
      table: { category: 'Content' },
    },
    errorText: {
      control: 'text',
      description: 'Validation error message switching the field into error state.',
      table: { category: 'State' },
    },
    variant: {
      control: 'select',
      options: ['outlined', 'filled'],
      description: 'Material 3 container style (`outlined` or `filled`).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic density/size preset.',
      table: { category: 'Appearance' },
    },
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'],
      description: 'Native HTML input `type`.',
      table: { category: 'Behavior' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the field as required.',
      table: { category: 'State' },
    },
    readOnly: {
      control: 'boolean',
      description: 'Prevents edits while keeping text selectable and focusable.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables interaction and applies muted styling.',
      table: { category: 'State' },
    },
    invalid: {
      control: 'boolean',
      description: 'Forces invalid ARIA/visual state even without `errorText`.',
      table: { category: 'State' },
    },
    clearable: {
      control: 'boolean',
      description: 'Displays a clear icon button when a value is present.',
      table: { category: 'Behavior' },
    },
    prependInnerIcon: {
      control: 'text',
      description: 'Leading MDI icon inside the input.',
      table: { category: 'Content' },
    },
    appendInnerIcon: {
      control: 'text',
      description: 'Trailing MDI icon inside the input.',
      table: { category: 'Content' },
    },
    onInput: {
      action: 'input',
      description: 'Emitted as the user types into the field.',
      table: { category: 'Events' },
    },
    onSubmit: {
      action: 'submit',
      description: 'Emitted when Enter is pressed.',
      table: { category: 'Events' },
    },
    onClear: {
      action: 'clear',
      description: 'Emitted when the clear button is clicked.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Email address',
    placeholder: 'dev@mono-magic.dev',
    helperText: 'Use your workspace email.',
    variant: 'outlined',
    size: 'md',
    type: 'email',
    required: false,
    readOnly: false,
    disabled: false,
    invalid: false,
    clearable: true,
    onInput: fn(),
    onSubmit: fn(),
    onClear: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls with typing verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByPlaceholderText('dev@mono-magic.dev');
    await userEvent.type(input, 'hi@mono-magic.dev');
    await expect(args.onInput).toHaveBeenCalled();
  },
};

/**
 * Side-by-side comparison of `outlined` and `filled` Material 3 text field variants.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 420px;">
        <MagicTextInput label="Outlined Variant" variant="outlined" placeholder="Outlined input" />
        <MagicTextInput label="Filled Variant" variant="filled" placeholder="Filled input" />
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` density presets (`xs`..`xl`).
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 420px;">
        <MagicTextInput label="Extra Small (xs)" size="xs" placeholder="XS density" />
        <MagicTextInput label="Small (sm)" size="sm" placeholder="SM density" />
        <MagicTextInput label="Medium (md)" size="md" placeholder="MD density" />
        <MagicTextInput label="Large (lg)" size="lg" placeholder="LG density" />
        <MagicTextInput label="Extra Large (xl)" size="xl" placeholder="XL density" />
      </div>
    `,
  }),
};

/**
 * Stateful multi-field form with live email/password validation and search filtering.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicTextInput },
    setup() {
      const email = ref('');
      const password = ref('');
      const search = ref('Atomic');
      const submitted = ref<string | null>(null);

      const emailError = () => {
        if (!email.value) return undefined;
        return email.value.includes('@')
          ? undefined
          : 'Enter a valid email address containing @';
      };

      const passwordError = () => {
        if (!password.value) return undefined;
        return password.value.length >= 6
          ? undefined
          : 'Password must be at least 6 characters';
      };

      const handleSubmit = () => {
        submitted.value = `Submitted ${email.value} (search="${search.value}")`;
      };

      return {
        email,
        password,
        search,
        submitted,
        emailError,
        passwordError,
        handleSubmit,
      };
    },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 420px;">
        <MagicTextInput
          v-model="email"
          label="Work Email"
          type="email"
          required
          clearable
          prepend-inner-icon="mdi-email-outline"
          placeholder="ada@mono-magic.dev"
          helper-text="Press Enter to submit"
          :error-text="emailError()"
          @submit="handleSubmit"
        />
        <MagicTextInput
          v-model="password"
          label="Password"
          type="password"
          variant="filled"
          required
          prepend-inner-icon="mdi-lock-outline"
          :error-text="passwordError()"
        />
        <MagicTextInput
          v-model="search"
          label="Quick filter"
          type="search"
          clearable
          prepend-inner-icon="mdi-magnify"
          :max-length="24"
        />
        <div class="text-caption">
          Live state — Email: "{{ email || '(empty)' }}" | Filter: "{{ search || '(empty)' }}"
        </div>
        <div v-if="submitted" class="text-caption text-success font-weight-medium">
          {{ submitted }}
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const emailInput = canvas.getByPlaceholderText('ada@mono-magic.dev');
    await userEvent.type(emailInput, 'ada@mono-magic.dev');
    await expect(canvas.getByText(/Email: "ada@mono-magic\.dev"/)).toBeInTheDocument();
  },
};

/**
 * Showcases `readOnly` and `disabled` text input states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 420px;">
        <MagicTextInput label="Read-only API token" value="magic_live_98a7bc" read-only />
        <MagicTextInput label="Disabled field" value="Locked value" disabled />
      </div>
    `,
  }),
};

/**
 * Showcases validation `errorText`, `required`, and `minLength`/`maxLength` edge cases.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 420px;">
        <MagicTextInput label="Required field" required helper-text="Cannot be left blank" />
        <MagicTextInput
          label="Project code"
          value="ab"
          error-text="Must be at least 3 characters"
          :min-length="3"
          :max-length="12"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates leading/trailing inner MDI icons and clearable search inputs.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 420px;">
        <MagicTextInput
          label="Workspace Search"
          type="search"
          value="Design Tokens"
          prepend-inner-icon="mdi-magnify"
          append-inner-icon="mdi-tune-variant"
          clearable
        />
        <MagicTextInput
          label="Repository URL"
          type="url"
          value="https://github.com/sukrutsathaye/mono-magic"
          variant="filled"
          prepend-inner-icon="mdi-link-variant"
        />
      </div>
    `,
  }),
};

/**
 * Verifies contrast and validation legibility under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicTextInput },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 420px;">
        <MagicTextInput label="Outlined Dark" variant="outlined" value="ada@mono-magic.dev" prepend-inner-icon="mdi-email-outline" />
        <MagicTextInput label="Filled Dark Error" variant="filled" value="invalid" error-text="Invalid format" />
      </div>
    `,
  }),
};
