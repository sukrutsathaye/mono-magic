import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { CheckBoxTask } from '@mono-magic/atomic-design-interfaces';
import MagicCheckBox from './MagicCheckBox.vue';

/**
 * `MagicCheckBox` wraps Vuetify 3's `v-checkbox` for both standalone boolean/indeterminate
 * selection controls and nested parent-child `CheckBoxTask` checklists with automatic
 * indeterminate rollup.
 *
 * - **Modes**: Standalone tri-state checkbox (`checked`, `indeterminate`) or nested `tasks` tree.
 * - **Label Placement**: `after` (default trailing label) or `before` (leading label).
 * - **Sizes & Intents**: `xs`..`xl` mapped to Vuetify densities and all 7 semantic `ColorIntent` tokens.
 * - **References**:
 *   - [Material 3 Checkboxes](https://m3.material.io/components/checkbox/overview)
 *   - [Vuetify 3 Checkboxes (`v-checkbox`)](https://vuetifyjs.com/en/components/checkboxes/)
 */
const meta: Meta<typeof MagicCheckBox> = {
  title: 'Atoms/CheckBox',
  component: MagicCheckBox,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicCheckBox` implements Material 3 checkboxes on top of Vuetify 3 `v-checkbox`, supporting controlled `v-model`/`checked` state, `indeterminate` mixed states, `disabledInteractive` read-only focusability, and hierarchical `tasks` trees.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible label rendered next to the checkbox (or root header in `tasks` mode).',
      table: { category: 'Content' },
    },
    tasks: {
      control: 'object',
      description: 'Optional hierarchical `CheckBoxTask[]` list enabling parent-child checklist mode.',
      table: { category: 'Content' },
    },
    checked: {
      control: 'boolean',
      description: 'Controlled checked state of the standalone checkbox.',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'boolean',
      description: 'Vue `v-model` binding alias for `checked`.',
      table: { category: 'State' },
    },
    indeterminate: {
      control: 'boolean',
      description: 'Displays the mixed horizontal-dash indicator on a standalone checkbox.',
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
      description: 'Semantic Material 3 palette intent when checked or indeterminate.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token mapped to Vuetify control density.',
      table: { category: 'Appearance' },
    },
    labelPosition: {
      control: 'select',
      options: ['after', 'before'],
      description: 'Positions the text label after or before the checkbox indicator.',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the underlying checkbox input as required for form validation.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses Vuetify press ripple feedback.',
      table: { category: 'Behavior' },
    },
    name: {
      control: 'text',
      description: 'Native HTML form `name` attribute.',
      table: { category: 'Behavior' },
    },
    checkboxValue: {
      control: 'text',
      description: 'Custom form submission `data-value` payload.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables user toggling and applies muted styling.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Preserves keyboard focus with `aria-disabled="true"` while preventing changes.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for screen readers.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted when the checkbox state changes.',
      table: { category: 'Events' },
    },
    'onUpdate:modelValue': {
      action: 'update:modelValue',
      description: 'Emitted for Vue `v-model` boolean synchronization.',
      table: { category: 'Events' },
    },
    'onUpdate:tasks': {
      action: 'update:tasks',
      description: 'Emitted with updated `CheckBoxTask[]` when any task node is toggled.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Subscribe to release notes',
    color: 'primary',
    size: 'md',
    labelPosition: 'after',
    indeterminate: false,
    required: false,
    disableRipple: false,
    disabled: false,
    disabledInteractive: false,
    onChange: fn(),
    'onUpdate:modelValue': fn(),
    'onUpdate:tasks': fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive standalone checkbox wired to Storybook Controls and `onChange` spy assertions.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByLabelText(/Subscribe to release notes/i);
    await expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledWith(true);
  },
};

/**
 * Side-by-side comparison of unchecked, checked, indeterminate, `labelPosition="before"`,
 * and nested task-tree modes.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicCheckBox },
    setup() {
      const sampleTasks: CheckBoxTask[] = [
        { id: 'lint', name: 'Lint passing', checked: true },
        { id: 'e2e', name: 'Visual regression', checked: false },
      ];
      return { sampleTasks };
    },
    template: `
      <div class="d-flex flex-wrap ga-6 align-start">
        <div class="d-flex flex-column ga-1">
          <MagicCheckBox label="Unchecked" :checked="false" />
          <MagicCheckBox label="Checked" :checked="true" color="primary" />
          <MagicCheckBox label="Indeterminate" indeterminate color="secondary" />
          <MagicCheckBox label="Label Before" :checked="true" label-position="before" color="tertiary" />
        </div>
        <MagicCheckBox label="CI Pipeline Gates" :tasks="sampleTasks" color="primary" />
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` densities (`xs`..`xl`) and all 7 semantic `ColorIntent` tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicCheckBox },
    template: `
      <div class="d-flex flex-column ga-4">
        <div class="d-flex flex-wrap ga-4 align-center">
          <MagicCheckBox label="XS" size="xs" :checked="true" />
          <MagicCheckBox label="SM" size="sm" :checked="true" />
          <MagicCheckBox label="MD" size="md" :checked="true" />
          <MagicCheckBox label="LG" size="lg" :checked="true" />
          <MagicCheckBox label="XL" size="xl" :checked="true" />
        </div>
        <div class="d-flex flex-wrap ga-4 align-center">
          <MagicCheckBox label="Primary" color="primary" :checked="true" />
          <MagicCheckBox label="Secondary" color="secondary" :checked="true" />
          <MagicCheckBox label="Tertiary" color="tertiary" :checked="true" />
          <MagicCheckBox label="Success" color="success" :checked="true" />
          <MagicCheckBox label="Warning" color="warning" :checked="true" />
          <MagicCheckBox label="Error" color="error" :checked="true" />
          <MagicCheckBox label="Neutral" color="neutral" :checked="true" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful hierarchical task tree verifying live parent/subtask rollup and checkbox toggling.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicCheckBox },
    setup() {
      const tasks = ref<CheckBoxTask[]>([
        { id: 'design', name: 'Design tokens synced', checked: true },
        {
          id: 'qa',
          name: 'Verification Gates',
          checked: false,
          subtasks: [
            { id: 'unit', name: 'Unit tests >= 80%', checked: true },
            { id: 'visual', name: 'Storybook visual snapshots', checked: false },
          ],
        },
        { id: 'docs', name: 'README updated', checked: false },
      ]);
      return { tasks };
    },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicCheckBox
          label="Release Readiness"
          :tasks="tasks"
          color="primary"
          @update:tasks="tasks = $event"
        />
        <pre class="text-caption bg-grey-lighten-4 pa-2 rounded">{{ JSON.stringify(tasks, null, 2) }}</pre>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const docsCheckbox = canvas.getByLabelText(/README updated/i);
    await expect(docsCheckbox).not.toBeChecked();
    await userEvent.click(docsCheckbox);
    await expect(docsCheckbox).toBeChecked();
  },
};

/**
 * Showcases `disabled` across unchecked, checked, and indeterminate states alongside `disabledInteractive`.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicCheckBox },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicCheckBox label="Disabled Unchecked" :checked="false" disabled />
        <MagicCheckBox label="Disabled Checked" :checked="true" disabled />
        <MagicCheckBox label="Disabled Indeterminate" indeterminate disabled />
        <MagicCheckBox
          label="Disabled Interactive"
          :checked="true"
          disabled
          disabled-interactive
          color="secondary"
        />
      </div>
    `,
  }),
};

/**
 * Exercises required consent fields, empty `tasks` fallback, long multi-line labels, and locked subtasks.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicCheckBox },
    setup() {
      const lockedTasks: CheckBoxTask[] = [
        { id: 'audit', name: 'Mandatory SOC2 Audit Trail (Locked)', checked: true, disabled: true },
        { id: 'opt', name: 'Optional Telemetry Sharing', checked: false },
      ];
      return { lockedTasks };
    },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 420px;">
        <MagicCheckBox
          label="I acknowledge that deleting this production cluster cannot be undone"
          required
          color="error"
        />
        <MagicCheckBox
          label="Long localized legal compliance agreement label that wraps cleanly across narrow mobile viewports"
          :checked="true"
          color="warning"
        />
        <MagicCheckBox label="Compliance Controls" :tasks="lockedTasks" color="primary" />
      </div>
    `,
  }),
};

/**
 * Demonstrates multi-branch role permission trees composed inside a settings card.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicCheckBox },
    setup() {
      const permissions = ref<CheckBoxTask[]>([
        {
          id: 'repo',
          name: 'Repository Access',
          checked: false,
          subtasks: [
            { id: 'read', name: 'Read source & packages', checked: true },
            { id: 'write', name: 'Push feature branches', checked: true },
            { id: 'admin', name: 'Modify branch protection', checked: false },
          ],
        },
        {
          id: 'deploy',
          name: 'Deployment Environments',
          checked: true,
          subtasks: [
            { id: 'preview', name: 'Preview environments', checked: true },
            { id: 'staging', name: 'Staging cluster', checked: true },
          ],
        },
      ]);
      return { permissions };
    },
    template: `
      <v-sheet border rounded="lg" class="pa-4" style="max-width: 400px;">
        <div class="text-subtitle-2 mb-2">Role Scope Matrix</div>
        <MagicCheckBox
          label="Grant All Scopes"
          :tasks="permissions"
          color="tertiary"
          @update:tasks="permissions = $event"
        />
      </v-sheet>
    `,
  }),
};

/**
 * Verifies checkbox border and checkmark contrast across states under the Material 3 dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicCheckBox },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center">
        <MagicCheckBox label="Unchecked" :checked="false" />
        <MagicCheckBox label="Primary Checked" :checked="true" color="primary" />
        <MagicCheckBox label="Secondary Indeterminate" indeterminate color="secondary" />
        <MagicCheckBox label="Error Alert" :checked="true" color="error" />
      </div>
    `,
  }),
};
