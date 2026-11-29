import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicStepper from './MagicStepper.svelte';

const STEPS = [
  { id: 'plan', label: 'Plan', description: 'Define scope' },
  { id: 'build', label: 'Build', optional: true },
  { id: 'verify', label: 'Verify', description: 'Run checks' },
];

/**
 * `MagicStepper` communicates progress through numbered or icon-driven workflow steps using
 * Material 3 Tailwind CSS v4 semantic tokens, supporting `horizontal` and `vertical` orientations,
 * `alternativeLabel` centered layouts, `linear` step locking, and inline step validation errors.
 *
 * - **Orientations**: `horizontal` (inline or `alternativeLabel`) and `vertical`.
 * - **Step States**: Active (`aria-current="step"`), completed (`✓`), optional, disabled, and error (`!`).
 * - **References**:
 *   - [Material 3 Progress & Navigation](https://m3.material.io/components/progress-indicators/overview)
 *   - [Svelte 5 `$bindable` Props](https://svelte.dev/docs/svelte/$bindable)
 */
const meta: Meta<typeof MagicStepper> = {
  title: 'Molecules/Stepper',
  component: MagicStepper,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicStepper` renders interactive or linear multi-step workflows across horizontal and vertical layouts with completion checkmarks, optional captions, and inline error diagnostics.',
      },
    },
  },
  argTypes: {
    steps: {
      control: 'object',
      description: 'Ordered array of `StepItem` definitions.',
      table: { category: 'Content' },
    },
    activeStep: {
      control: 'number',
      description: 'Controlled 0-indexed active step (`$bindable`).',
      table: { category: 'State' },
    },
    defaultActiveStep: {
      control: 'number',
      description: 'Initial 0-indexed active step when uncontrolled.',
      table: { category: 'State' },
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Arranges steps in a horizontal row or vertical stack.',
      table: { category: 'Layout' },
    },
    alternativeLabel: {
      control: 'boolean',
      description: 'Centers step labels beneath circular badges in horizontal mode.',
      table: { category: 'Layout' },
    },
    linear: {
      control: 'boolean',
      description: 'Restricts step selection to completed steps and the immediate next step.',
      table: { category: 'Behavior' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent for active and completed step badges.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token recorded on `data-size`.',
      table: { category: 'Appearance' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables all step trigger buttons.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the stepper root.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for steps and triggers.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label applied to the `role="list"` container.',
      table: { category: 'Accessibility' },
    },
    onstepchange: {
      action: 'onstepchange',
      description: 'Fired with `(index, step)` when a selectable step trigger is clicked.',
      table: { category: 'Events' },
    },
  },
  args: {
    steps: STEPS,
    defaultActiveStep: 1,
    orientation: 'horizontal',
    linear: false,
    alternativeLabel: false,
    color: 'primary',
    size: 'md',
    disabled: false,
    onstepchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying non-linear step selection and `onstepchange` spy invocation.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-stepper-trigger-verify'));
    await expect(args.onstepchange).toHaveBeenCalledWith(2, STEPS[2]);
  },
};

/**
 * Compares horizontal inline, horizontal `alternativeLabel`, and vertical stacked stepper layouts.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicStepper,
      layout: 'column',
      items: [
        {
          label: 'Horizontal Inline (Default)',
          props: { testId: 'st-var-horiz', steps: STEPS, defaultActiveStep: 1, orientation: 'horizontal' },
        },
        {
          label: 'Horizontal Alternative Label (Centered)',
          props: { testId: 'st-var-alt', steps: STEPS, defaultActiveStep: 1, orientation: 'horizontal', alternativeLabel: true },
        },
        {
          label: 'Vertical Workflow',
          props: { testId: 'st-var-vert', steps: STEPS, defaultActiveStep: 1, orientation: 'vertical' },
        },
      ],
    },
  }),
};

/**
 * Exercises semantic `ColorIntent` palettes (`primary`, `secondary`, `tertiary`, `success`) across sizes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicStepper,
      layout: 'column',
      items: [
        { label: 'Primary (SM)', props: { testId: 'st-col-pri', steps: STEPS, defaultActiveStep: 1, color: 'primary', size: 'sm' } },
        { label: 'Secondary (MD)', props: { testId: 'st-col-sec', steps: STEPS, defaultActiveStep: 1, color: 'secondary', size: 'md' } },
        { label: 'Tertiary (LG, Alternative Label)', props: { testId: 'st-col-ter', steps: STEPS, defaultActiveStep: 2, color: 'tertiary', size: 'lg', alternativeLabel: true } },
        { label: 'Success (All Completed)', props: { testId: 'st-col-suc', steps: STEPS, defaultActiveStep: 3, color: 'success' } },
      ],
    },
  }),
};

/**
 * Verifies `linear` progression unlocks future steps sequentially as the user advances.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-stepper-interactive',
    steps: STEPS,
    linear: true,
    defaultActiveStep: 0,
    onstepchange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const verifyTrigger = canvas.getByTestId('magic-stepper-interactive-trigger-verify');
    await expect(verifyTrigger).toBeDisabled();
    await userEvent.click(canvas.getByTestId('magic-stepper-interactive-trigger-build'));
    await expect(args.onstepchange).toHaveBeenCalledWith(1, STEPS[1]);
    await expect(verifyTrigger).toBeEnabled();
  },
};

/**
 * Showcases globally disabled steppers alongside individual locked steps and linear locks.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicStepper,
      layout: 'column',
      items: [
        {
          label: 'Globally Disabled Stepper',
          props: { testId: 'st-dis-all', steps: STEPS, defaultActiveStep: 1, disabled: true },
        },
        {
          label: 'Step-Level Disabled & Linear Lock',
          props: {
            testId: 'st-dis-step',
            linear: true,
            defaultActiveStep: 0,
            steps: [
              { id: 'auth', label: 'Authenticate', description: 'SSO verified' },
              { id: 'quota', label: 'Quota Review', description: 'Pending admin', disabled: true },
              { id: 'launch', label: 'Launch Cluster', description: 'Locked' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises inline step `error` badges (`!`) with `errorMessage` diagnostics and multi-stage pipelines.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicStepper,
      layout: 'column',
      items: [
        {
          label: 'Failed Deployment Step with Error Message',
          props: {
            testId: 'st-edge-err',
            defaultActiveStep: 1,
            steps: [
              { id: 's1', label: 'Scaffold', completed: true, description: 'Generated via Nx' },
              { id: 's2', label: 'Publish', error: true, errorMessage: 'Missing signing key' },
              { id: 's3', label: 'Promote', description: 'Blocked by error' },
            ],
          },
        },
        {
          label: 'Single-Step Minimal Pipeline',
          props: {
            testId: 'st-edge-single',
            defaultActiveStep: 0,
            steps: [{ id: 'solo', label: 'Instant Provisioning', description: 'Zero-config setup' }],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom step `icon` glyphs, custom `optionalLabel` captions, and vertical descriptions.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicStepper,
      layout: 'column',
      items: [
        {
          label: 'Custom Step Icons & Optional Captions',
          props: {
            testId: 'st-comp-icons',
            defaultActiveStep: 1,
            alternativeLabel: true,
            color: 'secondary',
            steps: [
              { id: 'spec', label: 'Contract', icon: '📐', completed: true },
              { id: 'code', label: 'Implement', icon: '⚡', optional: true, optionalLabel: 'AI Assisted' },
              { id: 'ship', label: 'Release', icon: '🚀', description: 'Canary rollout' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Verifies connector lines, inactive slate badges, and error/completed contrast in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicStepper,
      layout: 'column',
      items: [
        { props: { testId: 'st-dark-horiz', steps: STEPS, defaultActiveStep: 1, color: 'primary' } },
        {
          props: {
            testId: 'st-dark-err',
            orientation: 'vertical',
            defaultActiveStep: 1,
            steps: [
              { id: 'd1', label: 'Lint & Typecheck', completed: true },
              { id: 'd2', label: 'Visual Snapshot Gate', error: true, errorMessage: 'Baseline diff detected' },
            ],
          },
        },
      ],
    },
  }),
};
