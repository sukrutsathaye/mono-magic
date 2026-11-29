import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicFormField from './MagicFormField.svelte';

const createInputSnippet = (
  id: string,
  placeholder: string,
  value = '',
  disabled = false,
) =>
  createRawSnippet(() => ({
    render: () =>
      `<input id="${id}" type="text" value="${value}" placeholder="${placeholder}" ${disabled ? 'disabled' : ''} class="w-full bg-transparent outline-none disabled:cursor-not-allowed" />`,
  }));

/**
 * `MagicFormField` provides a standardized Material 3 field chrome (`outlined` or `filled`)
 * wrapping arbitrary form controls via Svelte 5 `children`, pairing `<label for={controlId}>`
 * associations, required `*` markers, leading `prefixSlot` / trailing `suffixSlot` adornments,
 * and `role="alert"` validation `errorText` or helper `hint` subscripts.
 *
 * - **Appearances**: `outlined` (rounded border) and `filled` (tinted top-rounded surface + bottom border).
 * - **Sizes**: `xs`, `sm`, `md`, `lg`, `xl` shell padding and font-size presets.
 * - **Subscript Sizing**: `fixed` (reserves vertical space to prevent layout shift) and `dynamic`.
 * - **References**:
 *   - [Material 3 Text Fields](https://m3.material.io/components/text-fields/overview)
 *   - [Svelte 5 Snippets (`{@render}`)](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicFormField> = {
  title: 'Molecules/FormField',
  component: MagicFormField,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicFormField` wraps `<input>`, `<select>`, or custom controls with accessible `<label>` linkage, `prefixSlot`/`suffixSlot` adornments, focus-within rings, and `errorText`/`hint` subscripts.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible `<label>` text bound to `controlId`.',
      table: { category: 'Content' },
    },
    hint: {
      control: 'text',
      description: 'Supporting helper message rendered below the shell when `errorText` is absent.',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'filled'],
      description: 'Material 3 container treatment (`outlined` box vs `filled` bottom-border surface).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Shell padding and typography preset.',
      table: { category: 'Appearance' },
    },
    hideRequiredMarker: {
      control: 'boolean',
      description: 'Hides the trailing `*` asterisk when `required` is `true`.',
      table: { category: 'Appearance' },
    },
    floatLabel: {
      control: 'select',
      options: ['auto', 'always'],
      description: 'Label floating mode metadata (`auto` vs `always`).',
      table: { category: 'Behavior' },
    },
    subscriptSizing: {
      control: 'select',
      options: ['fixed', 'dynamic'],
      description: 'Controls whether empty subscript space is reserved (`fixed`) or collapsed (`dynamic`).',
      table: { category: 'Layout' },
    },
    errorText: {
      control: 'text',
      description: 'Validation error message rendered in `role="alert"` and setting `data-invalid="true"`.',
      table: { category: 'State' },
    },
    required: {
      control: 'boolean',
      description: 'Appends a required `*` indicator to `label` unless `hideRequiredMarker` is enabled.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Lowers field opacity (`opacity-60`) for disabled form controls.',
      table: { category: 'State' },
    },
    controlId: {
      control: 'text',
      description: 'Explicit DOM `id` linking `<label for={controlId}>` to the slotted input control.',
      table: { category: 'Accessibility' },
    },
    id: {
      control: 'text',
      description: 'Optional root wrapper DOM `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for wrapper, label, shell, prefix, suffix, hint, and error.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Optional `aria-label` applied to the outer field container.',
      table: { category: 'Accessibility' },
    },
    prefixSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` rendered before the main control slot.',
      table: { category: 'Slots' },
    },
    suffixSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` rendered after the main control slot.',
      table: { category: 'Slots' },
    },
    children: {
      control: false,
      description: 'Primary Svelte 5 `Snippet` rendering the inner form input or select element.',
      table: { category: 'Slots' },
    },
  },
  args: {
    label: 'Workspace Email',
    hint: 'Used for CI notifications',
    appearance: 'outlined',
    size: 'md',
    floatLabel: 'auto',
    subscriptSizing: 'fixed',
    hideRequiredMarker: false,
    required: true,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default outlined form field verifying label text, required indicator, and helper hint rendering.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('magic-form-field-label')).toHaveTextContent('Workspace Email');
    await expect(canvas.getByTestId('magic-form-field-hint')).toHaveTextContent(
      'Used for CI notifications',
    );
  },
};

/**
 * Compares `outlined` and `filled` appearances alongside `fixed` vs `dynamic` subscript sizing.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicFormField,
      layout: 'grid',
      items: [
        {
          label: 'Outlined Appearance',
          props: {
            testId: 'ff-outlined',
            controlId: 'ff-outlined-input',
            appearance: 'outlined',
            label: 'Repository Slug',
            hint: 'Lowercase kebab-case identifier',
            required: true,
            children: createInputSnippet('ff-outlined-input', 'mono-magic', 'mono-magic'),
          },
        },
        {
          label: 'Filled Appearance',
          props: {
            testId: 'ff-filled',
            controlId: 'ff-filled-input',
            appearance: 'filled',
            label: 'Organization Handle',
            hint: 'Synced with GitHub org',
            children: createInputSnippet('ff-filled-input', '@sukrutsathaye', '@sukrutsathaye'),
          },
        },
        {
          label: 'Always Float + Dynamic Subscript',
          props: {
            testId: 'ff-dynamic',
            controlId: 'ff-dynamic-input',
            appearance: 'outlined',
            floatLabel: 'always',
            subscriptSizing: 'dynamic',
            label: 'Optional Tag Filter',
            children: createInputSnippet('ff-dynamic-input', 'scope:ui'),
          },
        },
        {
          label: 'Required Marker Hidden',
          props: {
            testId: 'ff-hidden-marker',
            controlId: 'ff-hidden-marker-input',
            appearance: 'filled',
            required: true,
            hideRequiredMarker: true,
            label: 'API Endpoint',
            hint: 'Required field without visual asterisk',
            children: createInputSnippet('ff-hidden-marker-input', 'https://api.mono-magic.dev'),
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` field density presets (`xs`, `sm`, `md`, `lg`, `xl`).
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicFormField,
      layout: 'column',
      items: (['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => ({
        props: {
          testId: `ff-size-${size}`,
          controlId: `ff-size-${size}-input`,
          size,
          appearance: size === 'lg' || size === 'xl' ? 'filled' : 'outlined',
          label: `Size ${size.toUpperCase()} Form Field`,
          subscriptSizing: 'dynamic',
          children: createInputSnippet(
            `ff-size-${size}-input`,
            `Enter ${size} text…`,
            `Sample ${size.toUpperCase()} value`,
          ),
        },
      })),
    },
  }),
};

/**
 * Interactive `<label for={controlId}>` focus association and live text entry verified via `play`.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicFormField,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'ff-interactive',
            controlId: 'ff-interactive-input',
            label: 'Notification Email',
            hint: 'Click the label to focus the slotted input',
            required: true,
            children: createInputSnippet('ff-interactive-input', 'ada@mono-magic.dev'),
          },
        },
      ],
    },
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('ff-interactive-label'));
    const input = canvas.getByPlaceholderText('ada@mono-magic.dev');
    await expect(input).toHaveFocus();
    await userEvent.type(input, 'ada@mono-magic.dev');
    await expect(input).toHaveValue('ada@mono-magic.dev');
  },
};

/**
 * Showcases `disabled` outlined and filled shells alongside read-only locked token fields.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicFormField,
      layout: 'grid',
      items: [
        {
          label: 'Disabled Outlined Field',
          props: {
            testId: 'ff-disabled-outlined',
            controlId: 'ff-disabled-outlined-input',
            appearance: 'outlined',
            disabled: true,
            label: 'Immutable Workspace ID',
            hint: 'Assigned at provisioning time',
            children: createInputSnippet(
              'ff-disabled-outlined-input',
              '',
              'ws_9f82c41a',
              true,
            ),
          },
        },
        {
          label: 'Disabled Filled Field',
          props: {
            testId: 'ff-disabled-filled',
            controlId: 'ff-disabled-filled-input',
            appearance: 'filled',
            disabled: true,
            required: true,
            label: 'Billing Region',
            hint: 'Contact enterprise support to migrate region',
            children: createInputSnippet('ff-disabled-filled-input', '', 'us-east-1', true),
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `errorText` validation states (`role="alert"`, `data-invalid="true"`), label-less fields, and long subscripts.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicFormField,
      layout: 'grid',
      items: [
        {
          label: 'Outlined Validation Error',
          props: {
            testId: 'ff-error-outlined',
            controlId: 'ff-error-outlined-input',
            appearance: 'outlined',
            required: true,
            label: 'Workspace Email',
            errorText: 'Please enter a valid corporate email address.',
            children: createInputSnippet('ff-error-outlined-input', '', 'invalid-email@'),
          },
        },
        {
          label: 'Filled Validation Error',
          props: {
            testId: 'ff-error-filled',
            controlId: 'ff-error-filled-input',
            appearance: 'filled',
            required: true,
            label: 'Port Number',
            errorText: 'Port must be between 1024 and 65535.',
            children: createInputSnippet('ff-error-filled-input', '', '80'),
          },
        },
        {
          label: 'Label-Less Aria-Labeled Field',
          props: {
            testId: 'ff-labelless',
            controlId: 'ff-labelless-input',
            ariaLabel: 'Quick filter query',
            hint: 'Accessible via ariaLabel when visual label is omitted',
            children: createInputSnippet('ff-labelless-input', 'Filter components…'),
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates `prefixSlot`, `suffixSlot`, and `children` Svelte 5 `Snippet` composition.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicFormField,
      layout: 'grid',
      items: [
        {
          label: 'Currency Prefix & Suffix Adornments',
          props: {
            testId: 'ff-slots-currency',
            controlId: 'ff-slots-currency-input',
            appearance: 'outlined',
            label: 'Monthly Token Budget',
            hint: 'Hard cap before wave throttling kicks in',
            prefixSlot: createRawSnippet(() => ({
              render: () => '<span class="font-semibold">$</span>',
            })),
            children: createInputSnippet('ff-slots-currency-input', '0.00', '250.00'),
            suffixSlot: createRawSnippet(() => ({
              render: () => '<span class="text-xs font-medium">USD</span>',
            })),
          },
        },
        {
          label: 'URL Protocol Prefix + Verified Badge Suffix',
          props: {
            testId: 'ff-slots-domain',
            controlId: 'ff-slots-domain-input',
            appearance: 'filled',
            label: 'Custom Storybook Domain',
            prefixSlot: createRawSnippet(() => ({
              render: () => '<span class="text-xs font-mono">https://</span>',
            })),
            children: createInputSnippet('ff-slots-domain-input', 'ui.example.com', 'ui.mono-magic.dev'),
            suffixSlot: createRawSnippet(() => ({
              render: () =>
                '<span class="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">SSL</span>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark-mode border contrast, `filled` slate-800 background, prefix/suffix muted icons, and error alerts.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicFormField,
      layout: 'grid',
      items: [
        {
          label: 'Dark Outlined + Adornments',
          props: {
            testId: 'ff-dark-outlined',
            controlId: 'ff-dark-outlined-input',
            appearance: 'outlined',
            label: 'Search Symbols',
            hint: 'Press / to focus',
            prefixSlot: createRawSnippet(() => ({
              render: () => '<span>🔍</span>',
            })),
            children: createInputSnippet('ff-dark-outlined-input', 'MagicFormField'),
          },
        },
        {
          label: 'Dark Filled + Error State',
          props: {
            testId: 'ff-dark-error',
            controlId: 'ff-dark-error-input',
            appearance: 'filled',
            required: true,
            label: 'Webhook Secret',
            errorText: 'Secret must be at least 32 characters.',
            children: createInputSnippet('ff-dark-error-input', '', 'short-key'),
          },
        },
      ],
    },
  }),
};
