import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicDatePicker from './MagicDatePicker.svelte';

/**
 * `MagicDatePicker` composes `MagicFormField` around native accessible `<input type="date">`
 * and `<input type="datetime-local">` controls, supporting single-date (`mode="single"`) and
 * dual-input date-range (`mode="range"`) selection, `$bindable` `value` / `rangeValue` state,
 * min/max date constraints, validation `errorText`, and one-click `clearable` reset.
 *
 * - **Modes**: `single`, `range`, plus `enableTime` (`datetime-local`).
 * - **Appearances & Sizes**: `outlined` / `filled` across `xs`, `sm`, `md`, `lg`, `xl`.
 * - **References**:
 *   - [Material 3 Date Pickers](https://m3.material.io/components/date-pickers/overview)
 *   - [Svelte 5 `$bindable` Rune](https://svelte.dev/docs/svelte/$bindable)
 */
const meta: Meta<typeof MagicDatePicker> = {
  title: 'Molecules/DatePicker',
  component: MagicDatePicker,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicDatePicker` wraps single or range ISO date/datetime inputs inside `MagicFormField` with `$bindable` value synchronization, `minDate`/`maxDate` constraints, and accessible error/hint subscripts.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Field label rendered above the date input shell.',
      table: { category: 'Content' },
    },
    hint: {
      control: 'text',
      description: 'Helper text displayed below the field when `errorText` is empty.',
      table: { category: 'Content' },
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text for `single` date mode.',
      table: { category: 'Content' },
    },
    startPlaceholder: {
      control: 'text',
      description: 'Placeholder and accessible label fallback for the range start input.',
      table: { category: 'Content' },
    },
    endPlaceholder: {
      control: 'text',
      description: 'Placeholder and accessible label fallback for the range end input.',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'filled'],
      description: 'Material 3 `MagicFormField` container style.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Input shell padding and font-size preset.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent metadata attribute.',
      table: { category: 'Appearance' },
    },
    hideRequiredMarker: {
      control: 'boolean',
      description: 'Suppresses the red `*` asterisk when `required` is `true`.',
      table: { category: 'Appearance' },
    },
    mode: {
      control: 'select',
      options: ['single', 'range'],
      description: 'Switches between a single date input and paired `start` / `end` range inputs.',
      table: { category: 'Behavior' },
    },
    enableTime: {
      control: 'boolean',
      description: 'Upgrades the underlying input type from `date` to `datetime-local`.',
      table: { category: 'Behavior' },
    },
    clearable: {
      control: 'boolean',
      description: 'Renders an inline `✕` clear button when a date value is present.',
      table: { category: 'Behavior' },
    },
    minDate: {
      control: 'text',
      description: 'Minimum selectable ISO date (`YYYY-MM-DD`).',
      table: { category: 'Behavior' },
    },
    maxDate: {
      control: 'text',
      description: 'Maximum selectable ISO date (`YYYY-MM-DD`).',
      table: { category: 'Behavior' },
    },
    floatLabel: {
      control: 'select',
      options: ['auto', 'always'],
      description: 'Label floating behavior forwarded to `MagicFormField`.',
      table: { category: 'Behavior' },
    },
    subscriptSizing: {
      control: 'select',
      options: ['fixed', 'dynamic'],
      description: 'Reserves fixed subscript height (`fixed`) or collapses when empty (`dynamic`).',
      table: { category: 'Layout' },
    },
    value: {
      control: 'text',
      description: 'Controlled ISO date string (`bind:value`) in `single` mode.',
      table: { category: 'State' },
    },
    defaultValue: {
      control: 'text',
      description: 'Initial uncontrolled ISO date string in `single` mode.',
      table: { category: 'State' },
    },
    rangeValue: {
      control: 'object',
      description: 'Controlled `{ start, end }` range object (`bind:rangeValue`) in `range` mode.',
      table: { category: 'State' },
    },
    defaultRangeValue: {
      control: 'object',
      description: 'Initial `{ start, end }` range value when uncontrolled.',
      table: { category: 'State' },
    },
    errorText: {
      control: 'text',
      description: 'Validation error message switching the field into `data-invalid="true"` state.',
      table: { category: 'State' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the date input(s) as required.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables date input interaction and hides the clear button.',
      table: { category: 'State' },
    },
    readOnly: {
      control: 'boolean',
      description: 'Prevents editing while keeping the date value focusable and copyable.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional input control DOM `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for wrapper, field, inputs, and clear button.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` forwarded to the date input(s).',
      table: { category: 'Accessibility' },
    },
    onchange: {
      action: 'onchange',
      description: 'Invoked with `(value: string | null)` when the single date input changes or clears.',
      table: { category: 'Events' },
    },
    onrangechange: {
      action: 'onrangechange',
      description: 'Invoked with `{ start, end }` when either range bound changes or clears.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Release Date',
    hint: 'ISO YYYY-MM-DD schedule target',
    mode: 'single',
    value: '2026-11-29',
    clearable: true,
    appearance: 'outlined',
    size: 'md',
    color: 'primary',
    required: false,
    disabled: false,
    readOnly: false,
    enableTime: false,
    onchange: fn(),
    onrangechange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default clearable single-date picker verifying `onchange(null)` when the clear button is clicked.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-date-picker-clear'));
    await expect(args.onchange).toHaveBeenCalledWith(null);
  },
};

/**
 * Compares `outlined` single, `filled` single, `range` window, and `enableTime` (`datetime-local`) variants.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDatePicker,
      layout: 'grid',
      items: [
        {
          label: 'Outlined Single Date',
          props: {
            testId: 'dp-outlined-single',
            label: 'Milestone Date',
            appearance: 'outlined',
            value: '2026-11-29',
            hint: 'Standard outlined field',
            clearable: true,
          },
        },
        {
          label: 'Filled Single Date',
          props: {
            testId: 'dp-filled-single',
            label: 'Cutoff Date',
            appearance: 'filled',
            value: '2026-12-15',
            hint: 'Filled surface container',
            clearable: true,
          },
        },
        {
          label: 'Date Range Mode',
          props: {
            testId: 'dp-range',
            label: 'Sprint Window',
            mode: 'range',
            appearance: 'outlined',
            rangeValue: { start: '2026-11-01', end: '2026-11-14' },
            hint: 'Two-week iteration window',
            clearable: true,
          },
        },
        {
          label: 'Date + Time (datetime-local)',
          props: {
            testId: 'dp-datetime',
            label: 'Deployment Window',
            enableTime: true,
            appearance: 'filled',
            value: '2026-11-29T14:30',
            hint: 'UTC timestamp',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) and semantic `ColorIntent` configurations.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDatePicker,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'dp-xs',
            size: 'xs',
            color: 'primary',
            label: 'XS Primary Date',
            value: '2026-03-01',
            subscriptSizing: 'dynamic',
          },
        },
        {
          props: {
            testId: 'dp-sm',
            size: 'sm',
            color: 'secondary',
            label: 'SM Secondary Date',
            value: '2026-06-15',
            subscriptSizing: 'dynamic',
          },
        },
        {
          props: {
            testId: 'dp-md',
            size: 'md',
            color: 'tertiary',
            label: 'MD Tertiary Date',
            value: '2026-09-01',
            subscriptSizing: 'dynamic',
          },
        },
        {
          props: {
            testId: 'dp-lg',
            size: 'lg',
            color: 'success',
            appearance: 'filled',
            label: 'LG Filled Success Date',
            value: '2026-11-29',
            subscriptSizing: 'dynamic',
          },
        },
        {
          props: {
            testId: 'dp-xl',
            size: 'xl',
            color: 'warning',
            label: 'XL Range Schedule',
            mode: 'range',
            rangeValue: { start: '2026-12-01', end: '2026-12-31' },
            subscriptSizing: 'dynamic',
          },
        },
      ],
    },
  }),
};

/**
 * Interactive range picker verifying live `start` bound updates and `onrangechange` callback payload.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'dp-interactive',
    label: 'Release Freeze Window',
    mode: 'range',
    rangeValue: { start: '2026-11-01', end: '2026-11-14' },
    clearable: true,
    hint: 'Adjust start date to test onrangechange',
    onrangechange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const startInput = canvas.getByTestId('dp-interactive-start');
    await fireEvent.input(startInput, { target: { value: '2026-11-03' } });
    await expect(args.onrangechange).toHaveBeenCalledWith({
      start: '2026-11-03',
      end: '2026-11-14',
    });
  },
};

/**
 * Showcases `disabled` single/range fields and `readOnly` audit timestamps (where clear is suppressed).
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDatePicker,
      layout: 'grid',
      items: [
        {
          label: 'Disabled Single Date',
          props: {
            testId: 'dp-disabled-single',
            label: 'Archived Date',
            value: '2025-01-15',
            disabled: true,
            clearable: true,
            hint: 'Locked historical record',
          },
        },
        {
          label: 'Disabled Range Picker',
          props: {
            testId: 'dp-disabled-range',
            label: 'Closed Fiscal Quarter',
            mode: 'range',
            appearance: 'filled',
            rangeValue: { start: '2026-01-01', end: '2026-03-31' },
            disabled: true,
          },
        },
        {
          label: 'Read-Only Timestamp (Clear Hidden)',
          props: {
            testId: 'dp-readonly',
            label: 'Signed-Off At',
            enableTime: true,
            value: '2026-11-29T09:00',
            readOnly: true,
            clearable: true,
            hint: 'Copyable immutable timestamp',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises required validation `errorText`, empty `null` states, and `minDate`/`maxDate` boundary constraints.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDatePicker,
      layout: 'grid',
      items: [
        {
          label: 'Validation Error State',
          props: {
            testId: 'dp-error-single',
            label: 'Expiration Date',
            value: '2024-01-01',
            required: true,
            errorText: 'Expiration date must be in the future.',
          },
        },
        {
          label: 'Invalid Inverted Range',
          props: {
            testId: 'dp-error-range',
            label: 'Reservation Window',
            mode: 'range',
            appearance: 'filled',
            required: true,
            rangeValue: { start: '2026-12-20', end: '2026-12-05' },
            errorText: 'End date cannot precede start date.',
          },
        },
        {
          label: 'Empty Value + Min/Max Constraints',
          props: {
            testId: 'dp-empty-bounded',
            label: 'Q4 Launch Slot',
            value: null,
            minDate: '2026-10-01',
            maxDate: '2026-12-31',
            required: true,
            hideRequiredMarker: true,
            hint: 'Permitted range: 2026-10-01 to 2026-12-31',
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates `MagicFormField` shell composition options (`floatLabel`, `subscriptSizing`, custom range placeholders).
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDatePicker,
      layout: 'grid',
      items: [
        {
          label: 'Always-Floated Label + Bounded Window',
          props: {
            testId: 'dp-comp-float',
            label: 'Maintenance Window Start',
            floatLabel: 'always',
            enableTime: true,
            value: '2026-12-05T22:00',
            minDate: '2026-12-01T00:00',
            maxDate: '2026-12-31T23:59',
            clearable: true,
            hint: 'All times in UTC',
          },
        },
        {
          label: 'Custom Range Placeholders + Dynamic Subscript',
          props: {
            testId: 'dp-comp-range',
            label: 'Audit Log Filter',
            mode: 'range',
            appearance: 'filled',
            subscriptSizing: 'dynamic',
            startPlaceholder: 'From YYYY-MM-DD',
            endPlaceholder: 'To YYYY-MM-DD',
            rangeValue: { start: '2026-11-01', end: '2026-11-29' },
            clearable: true,
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark-mode input contrast, `filled` vs `outlined` borders, and error subscript legibility.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDatePicker,
      layout: 'grid',
      items: [
        {
          label: 'Dark Outlined Single',
          props: {
            testId: 'dp-dark-single',
            label: 'Release Target',
            appearance: 'outlined',
            value: '2026-11-29',
            clearable: true,
            hint: 'Synced with release train',
          },
        },
        {
          label: 'Dark Filled Range + Error',
          props: {
            testId: 'dp-dark-range-error',
            label: 'Blackout Dates',
            mode: 'range',
            appearance: 'filled',
            required: true,
            rangeValue: { start: '2026-12-24', end: null },
            errorText: 'Select an end date to complete the blackout window.',
          },
        },
      ],
    },
  }),
};
