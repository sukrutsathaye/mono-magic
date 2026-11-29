import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import CheckBoxStoryDemo from './CheckBoxStoryDemo.svelte';
import MagicCheckBox from './MagicCheckBox.svelte';

/**
 * `MagicCheckBox` wraps Bits UI's `Checkbox.Root` with Material 3 Tailwind CSS v4 tokens,
 * tri-state (`checked` / `indeterminate` / unchecked) synchronization, and recursive
 * parent-task / subtask checklist rollups.
 *
 * - **States**: Unchecked, `checked`, `indeterminate`, `disabled`, and focusable `disabledInteractive`.
 * - **Task Trees**: Automatic tri-state rollup across `tasks` and nested `subtasks` via `ontaskschange`.
 * - **Sizes & Intents**: `xs`..`xl` across all 7 semantic `ColorIntent` palettes with `before` / `after` label placement.
 * - **References**:
 *   - [Material 3 Checkbox](https://m3.material.io/components/checkbox/overview)
 *   - [Bits UI Checkbox](https://bits-ui.com/docs/components/checkbox)
 */
const meta: Meta<typeof MagicCheckBox> = {
  title: 'Atoms/CheckBox',
  component: MagicCheckBox,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicCheckBox` provides Material 3 tri-state checkboxes and hierarchical task/subtask checklists on top of Bits UI `Checkbox.Root` with `$bindable()` state and accessible `aria-checked="mixed"` support.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible checkbox label text.',
      table: { category: 'Content' },
    },
    tasks: {
      control: 'object',
      description: 'Optional nested `CheckBoxTask[]` tree whose completion rolls up into the root checkbox.',
      table: { category: 'Content' },
    },
    checked: {
      control: 'boolean',
      description: 'Controlled or `$bindable()` checked state.',
      table: { category: 'State' },
    },
    indeterminate: {
      control: 'boolean',
      description: 'Controlled or `$bindable()` mixed/indeterminate state (`aria-checked="mixed"`).',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables toggling on the root checkbox and any nested tasks.',
      table: { category: 'State' },
    },
    disabledInteractive: {
      control: 'boolean',
      description: 'Marks the checkbox `readonly` while preserving keyboard focusability.',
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
      description: 'Semantic Material 3 color intent when checked or indeterminate.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset scaling control box and label typography.',
      table: { category: 'Appearance' },
    },
    labelPosition: {
      control: 'select',
      options: ['after', 'before'],
      description: 'Places the text label after or before the checkbox control.',
      table: { category: 'Layout' },
    },
    required: {
      control: 'boolean',
      description: 'Marks the checkbox required and renders a semantic `*` indicator.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses ripple/press feedback metadata (`data-disable-ripple`).',
      table: { category: 'Behavior' },
    },
    name: {
      control: 'text',
      description: 'Form field `name` forwarded to `Checkbox.Root`.',
      table: { category: 'Behavior' },
    },
    checkboxValue: {
      control: 'text',
      description: 'Form submission `value` attribute forwarded to `Checkbox.Root`.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` forwarded to `Checkbox.Root`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-check-box` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override when `label` is omitted.',
      table: { category: 'Accessibility' },
    },
    onchange: {
      action: 'onchange',
      description: 'Invoked with the next boolean `checked` value whenever toggled.',
      table: { category: 'Events' },
    },
    ontaskschange: {
      action: 'ontaskschange',
      description: 'Invoked with the updated immutable `CheckBoxTask[]` tree when tasks or subtasks change.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Subscribe to release notes',
    checked: false,
    indeterminate: false,
    color: 'primary',
    size: 'md',
    labelPosition: 'after',
    required: false,
    disableRipple: false,
    disabled: false,
    disabledInteractive: false,
    onchange: fn(),
    ontaskschange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls with automated toggle spy verification.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole('checkbox', {
      name: 'Subscribe to release notes',
    });
    await expect(checkbox).toBeEnabled();
    await userEvent.click(checkbox);
    await expect(args.onchange).toHaveBeenCalledWith(true);
  },
};

/**
 * Side-by-side comparison of unchecked, `checked`, `indeterminate`, `labelPosition: 'before'`, and `required` variants.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCheckBox,
      layout: 'row',
      items: [
        { props: { testId: 'cb-unchecked', label: 'Unchecked', checked: false } },
        { props: { testId: 'cb-checked', label: 'Checked', checked: true } },
        { props: { testId: 'cb-indeterminate', label: 'Indeterminate', indeterminate: true, color: 'secondary' } },
        { props: { testId: 'cb-before', label: 'Label Before', checked: true, labelPosition: 'before' } },
        { props: { testId: 'cb-required', label: 'Required Terms', required: true } },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` tokens (`xs`..`xl`) alongside all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCheckBox,
      layout: 'row',
      items: [
        { props: { testId: 'cb-xs', label: 'XS', size: 'xs', checked: true } },
        { props: { testId: 'cb-sm', label: 'SM', size: 'sm', checked: true } },
        { props: { testId: 'cb-md', label: 'MD', size: 'md', checked: true } },
        { props: { testId: 'cb-lg', label: 'LG', size: 'lg', checked: true } },
        { props: { testId: 'cb-xl', label: 'XL', size: 'xl', checked: true } },
        { props: { testId: 'cb-primary', label: 'Primary', color: 'primary', checked: true } },
        { props: { testId: 'cb-secondary', label: 'Secondary', color: 'secondary', checked: true } },
        { props: { testId: 'cb-tertiary', label: 'Tertiary', color: 'tertiary', checked: true } },
        { props: { testId: 'cb-success', label: 'Success', color: 'success', checked: true } },
        { props: { testId: 'cb-warning', label: 'Warning', color: 'warning', checked: true } },
        { props: { testId: 'cb-error', label: 'Error', color: 'error', checked: true } },
        { props: { testId: 'cb-neutral', label: 'Neutral', color: 'neutral', checked: true } },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 checklist and nested task/subtask rollup demo with automated interaction assertions.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: CheckBoxStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('terms-cb-control'));
    await expect(canvas.getByTestId('checkbox-terms-status')).toHaveTextContent(
      'Agreed: true',
    );
    await userEvent.click(canvas.getByTestId('tree-cb-task-1-sub-1'));
    await expect(canvas.getByTestId('tree-cb-task-1')).toHaveAttribute(
      'aria-checked',
      'true',
    );
  },
};

/**
 * Showcases `disabled` (unchecked, checked, indeterminate) and focusable `disabledInteractive` states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCheckBox,
      layout: 'row',
      items: [
        { props: { testId: 'cb-dis-off', label: 'Disabled Unchecked', disabled: true } },
        { props: { testId: 'cb-dis-on', label: 'Disabled Checked', checked: true, disabled: true } },
        { props: { testId: 'cb-dis-indet', label: 'Disabled Indeterminate', indeterminate: true, disabled: true } },
        {
          props: {
            testId: 'cb-dis-interactive',
            label: 'Disabled Interactive',
            checked: true,
            disabled: true,
            disabledInteractive: true,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises required error emphasis, standalone icon-table row selection (empty `label` + `ariaLabel`), and long legal copy.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCheckBox,
      layout: 'column',
      items: [
        {
          label: 'Required Error Acknowledgement',
          props: {
            testId: 'cb-edge-error',
            label: 'I understand this irreversible workspace deletion cannot be undone',
            color: 'error',
            required: true,
            checked: true,
          },
        },
        {
          label: 'Label-less Table Row Selector (ariaLabel)',
          props: {
            testId: 'cb-edge-nolabel',
            label: '',
            ariaLabel: 'Select row #42',
            checked: true,
          },
        },
        {
          label: 'Extended Multi-Clause Consent Label',
          props: {
            testId: 'cb-edge-long',
            label: 'Agree to the Enterprise Data Processing Addendum, Service Level Objectives, and Cross-Region Replication Terms',
            color: 'warning',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises hierarchical `tasks` + `subtasks` composition with partial indeterminate rollups and locked subtasks.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCheckBox,
      layout: 'grid',
      items: [
        {
          label: 'Partial Rollup Task Tree',
          props: {
            testId: 'cb-comp-partial',
            label: 'CI Verification Pipeline',
            color: 'primary',
            tasks: [
              { id: 'lint', name: 'ESLint & svelte-check', checked: true },
              {
                id: 'tests',
                name: 'Automated Test Suites',
                checked: false,
                subtasks: [
                  { id: 'unit', name: 'Vitest unit tests', checked: true },
                  { id: 'vis', name: 'Playwright visual snapshots', checked: false },
                ],
              },
            ],
          },
        },
        {
          label: 'Completed Tree With Locked Audit Step',
          props: {
            testId: 'cb-comp-complete',
            label: 'Compliance Gate',
            color: 'success',
            tasks: [
              { id: 'sbom', name: 'SBOM generated', checked: true, disabled: true },
              { id: 'sign', name: 'Provenance attestation signed', checked: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Verifies checkbox borders, checkmarks, and indeterminate contrast under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicCheckBox,
      layout: 'row',
      items: [
        { props: { testId: 'dark-cb-off', label: 'Unchecked', checked: false } },
        { props: { testId: 'dark-cb-primary', label: 'Primary', checked: true, color: 'primary' } },
        { props: { testId: 'dark-cb-indet', label: 'Indeterminate', indeterminate: true, color: 'secondary' } },
        { props: { testId: 'dark-cb-error', label: 'Critical', checked: true, color: 'error', required: true } },
      ],
    },
  }),
};
