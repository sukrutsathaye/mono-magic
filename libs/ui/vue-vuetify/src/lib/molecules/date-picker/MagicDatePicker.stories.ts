import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, within } from 'storybook/test';
import type { DateRangeValue } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicFormField from '../form-field/MagicFormField.vue';
import MagicDatePicker from './MagicDatePicker.vue';

/**
 * `MagicDatePicker` wraps Vuetify 3's `v-text-field` over native ISO `date` and
 * `datetime-local` inputs to support both `single` date selection and coordinated
 * `range` (`start` / `end`) intervals.
 *
 * - **Modes**: `single` (two-way `v-model` / `value`) and `range` (`rangeValue` + `rangeChange`).
 * - **Time Precision**: Optional `enableTime` switches inputs from `YYYY-MM-DD` to `YYYY-MM-DDTHH:mm`.
 * - **Appearances & Constraints**: `outlined` and `filled` fields with `minDate`, `maxDate`, `clearable`, and `errorText` validation.
 * - **References**:
 *   - [Material 3 Date Pickers](https://m3.material.io/components/date-pickers/overview)
 *   - [Vuetify 3 Date Pickers (`v-date-picker`)](https://vuetifyjs.com/en/components/date-pickers/)
 *   - [Vuetify 3 Text Fields (`v-text-field`)](https://vuetifyjs.com/en/components/text-fields/)
 */
const meta: Meta<typeof MagicDatePicker> = {
  title: 'Molecules/DatePicker',
  component: MagicDatePicker,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicDatePicker` provides accessible single-date, datetime, and start/end date-range inputs built on Vuetify 3 `v-text-field` with automatic cross-bound `min`/`max` enforcement, density tokens, and error messaging.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Floating field label displayed in `single` mode (also used as fallback `aria-label`).',
      table: { category: 'Content' },
    },
    placeholder: {
      control: 'text',
      description: 'Optional placeholder text for `single` mode.',
      table: { category: 'Content' },
    },
    startPlaceholder: {
      control: 'text',
      description: 'Label applied to the start input in `range` mode (defaults to `"Start date"`).',
      table: { category: 'Content' },
    },
    endPlaceholder: {
      control: 'text',
      description: 'Label applied to the end input in `range` mode (defaults to `"End date"`).',
      table: { category: 'Content' },
    },
    hint: {
      control: 'text',
      description: 'Persistent helper caption rendered below the `single` date input.',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'filled'],
      description: 'Material 3 text field container style.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token mapped to Vuetify input density.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 focus highlight color.',
      table: { category: 'Appearance' },
    },
    mode: {
      control: 'select',
      options: ['single', 'range'],
      description: 'Switches between a single date control and paired start/end range inputs.',
      table: { category: 'Behavior' },
    },
    enableTime: {
      control: 'boolean',
      description: 'Enables time-of-day selection via `datetime-local` inputs.',
      table: { category: 'Behavior' },
    },
    minDate: {
      control: 'text',
      description: 'Minimum selectable ISO date/datetime boundary.',
      table: { category: 'Behavior' },
    },
    maxDate: {
      control: 'text',
      description: 'Maximum selectable ISO date/datetime boundary.',
      table: { category: 'Behavior' },
    },
    clearable: {
      control: 'boolean',
      description: 'Displays a clear icon button when enabled and editable.',
      table: { category: 'Behavior' },
    },
    value: {
      control: 'text',
      description: 'Controlled ISO date/datetime value in `single` mode.',
      table: { category: 'State' },
    },
    defaultValue: {
      control: 'text',
      description: 'Initial uncontrolled ISO date/datetime value in `single` mode.',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'text',
      description: 'Two-way `v-model` alias for `value` in `single` mode.',
      table: { category: 'State' },
    },
    rangeValue: {
      control: 'object',
      description: 'Controlled `{ start, end }` range object in `range` mode.',
      table: { category: 'State' },
    },
    defaultRangeValue: {
      control: 'object',
      description: 'Initial uncontrolled `{ start, end }` range object in `range` mode.',
      table: { category: 'State' },
    },
    errorText: {
      control: 'text',
      description: 'Validation error message placing the field into an invalid state.',
      table: { category: 'State' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the underlying date input as required.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables user interaction and applies muted styling.',
      table: { category: 'State' },
    },
    readOnly: {
      control: 'boolean',
      description: 'Prevents editing while keeping the value focusable and readable.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional root wrapper `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for the picker container.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted when the `single` date value changes.',
      table: { category: 'Events' },
    },
    onRangeChange: {
      action: 'rangeChange',
      description: 'Emitted with `{ start, end }` when either range input changes.',
      table: { category: 'Events' },
    },
    'onUpdate:modelValue': {
      action: 'update:modelValue',
      description: 'Emitted to synchronize `v-model` in `single` mode.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Session Date',
    hint: 'Pick a target date',
    value: '2026-11-29',
    mode: 'single',
    appearance: 'outlined',
    size: 'md',
    color: 'primary',
    enableTime: false,
    clearable: false,
    required: false,
    disabled: false,
    readOnly: false,
    onChange: fn(),
    onRangeChange: fn(),
    'onUpdate:modelValue': fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to Storybook Controls verifying initial ISO date rendering.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByDisplayValue('2026-11-29')).toBeTruthy();
  },
};

/**
 * Side-by-side comparison of `outlined` single, `filled` single with `enableTime`, and `range` mode.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicDatePicker },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 520px;">
        <MagicDatePicker label="Outlined Single Date" appearance="outlined" value="2026-11-29" hint="ISO YYYY-MM-DD" />
        <MagicDatePicker label="Filled Date & Time" appearance="filled" enable-time value="2026-11-29T09:30" clearable />
        <MagicDatePicker
          mode="range"
          appearance="outlined"
          start-placeholder="Sprint Start"
          end-placeholder="Sprint End"
          :range-value="{ start: '2026-11-01', end: '2026-11-15' }"
        />
      </div>
    `,
  }),
};

/**
 * Exercises `AtomicSize` density presets (`xs`, `md`, `xl`) and semantic `ColorIntent` accents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicDatePicker },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 420px;">
        <MagicDatePicker label="Compact XS Primary" size="xs" color="primary" value="2026-11-01" />
        <MagicDatePicker label="Medium MD Secondary" size="md" color="secondary" appearance="filled" value="2026-11-15" />
        <MagicDatePicker label="Spacious XL Tertiary" size="xl" color="tertiary" value="2026-11-29" />
      </div>
    `,
  }),
};

/**
 * Stateful `v-model` and `@range-change` showcase with quick-select preset buttons.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicDatePicker, MagicButton },
    setup() {
      const targetDate = ref<string | null>('2026-11-29');
      const sprintRange = ref<DateRangeValue>({ start: '2026-12-01', end: '2026-12-14' });
      const setPreset = (iso: string | null) => {
        targetDate.value = iso;
      };
      const onRange = (next: DateRangeValue) => {
        sprintRange.value = next;
      };
      return { targetDate, sprintRange, setPreset, onRange };
    },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 520px;">
        <div class="d-flex flex-column ga-2">
          <MagicDatePicker v-model="targetDate" label="Release Cutover" clearable hint="Two-way v-model binding" />
          <div class="d-flex flex-wrap ga-2 align-center">
            <MagicButton label="Set Q4 Freeze" size="xs" variant="tonal" @click="setPreset('2026-12-18')" />
            <MagicButton label="Clear" size="xs" variant="outlined" color="neutral" @click="setPreset(null)" />
            <span class="text-caption text-medium-emphasis">Selected: {{ targetDate ?? 'none' }}</span>
          </div>
        </div>
        <div class="d-flex flex-column ga-1">
          <MagicDatePicker
            mode="range"
            start-placeholder="Window Start"
            end-placeholder="Window End"
            :range-value="sprintRange"
            @range-change="onRange"
          />
          <span class="text-caption text-medium-emphasis">
            Range: {{ sprintRange.start ?? '—' }} → {{ sprintRange.end ?? '—' }}
          </span>
        </div>
      </div>
    `,
  }),
};

/**
 * Showcases `disabled` and `readOnly` states across single and range configurations.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicDatePicker },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 520px;">
        <MagicDatePicker label="Disabled Date" value="2026-11-29" disabled hint="Editing locked while syncing" />
        <MagicDatePicker label="Read-Only Milestone" value="2026-12-31" read-only appearance="filled" />
        <MagicDatePicker
          mode="range"
          disabled
          :range-value="{ start: '2026-10-01', end: '2026-10-31' }"
        />
      </div>
    `,
  }),
};

/**
 * Exercises `errorText` validation states, `minDate` / `maxDate` boundaries, and empty `required` fields.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicDatePicker },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 420px;">
        <MagicDatePicker
          label="Out-of-Bounds Release Date"
          value="2025-01-01"
          min-date="2026-01-01"
          max-date="2026-12-31"
          error-text="Date must fall within the 2026 fiscal calendar (2026-01-01 to 2026-12-31)."
        />
        <MagicDatePicker
          label="Required Unset Deadline"
          :value="null"
          required
          error-text="Target deadline is required before publishing."
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates composing `MagicDatePicker` inside `MagicFormField` for unified form layout alignment.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicDatePicker, MagicFormField },
    template: `
      <div style="max-width: 520px;">
        <MagicFormField
          label="Maintenance Blackout Window"
          hint="Both start and end dates are inclusive (UTC)."
          required
        >
          <MagicDatePicker
            mode="range"
            min-date="2026-01-01"
            max-date="2026-12-31"
            start-placeholder="Blackout Start"
            end-placeholder="Blackout End"
            :range-value="{ start: '2026-11-28', end: '2026-11-30' }"
          />
        </MagicFormField>
      </div>
    `,
  }),
};

/**
 * Verifies outlined, filled, range, and validation error contrast under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicDatePicker },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 520px;">
        <MagicDatePicker label="Dark Outlined Date" value="2026-11-29" hint="Standard dark surface" />
        <MagicDatePicker label="Dark Filled DateTime" appearance="filled" color="secondary" enable-time value="2026-11-29T18:00" />
        <MagicDatePicker label="Dark Validation Error" value="2024-05-01" error-text="Date is in the past" />
      </div>
    `,
  }),
};
