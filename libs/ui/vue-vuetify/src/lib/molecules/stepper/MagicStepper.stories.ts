import { computed, ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { StepItem } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicStepper from './MagicStepper.vue';

const STEPS: StepItem[] = [
  { id: 'plan', label: 'Plan', description: 'Define contracts', completed: true },
  { id: 'build', label: 'Implement', description: 'Write components' },
  { id: 'verify', label: 'Verify', description: 'Run tests & baselines', optional: true },
];

/**
 * `MagicStepper` guides users through multi-step workflows in horizontal or vertical
 * layouts, rendering semantic step badges (`aria-current="step"`), Vuetify `v-icon`
 * completion/custom glyphs, optional labels, linear progression guards, and alert messages.
 *
 * - **Vuetify Primitives**: `v-icon` (`mdi-check` and normalized MDI step icons) with semantic M3 surface/intent classes.
 * - **Orientations & Modes**: `horizontal` / `vertical` and free-jump vs `linear` sequential locking.
 * - **References**:
 *   - [Material 3 Navigation & Progress Guidelines](https://m3.material.io/components/progress-indicators/overview)
 *   - [Vuetify 3 Steppers (`v-stepper`)](https://vuetifyjs.com/en/components/steppers/)
 */
const meta: Meta<typeof MagicStepper> = {
  title: 'Molecules/Stepper',
  component: MagicStepper,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicStepper` renders accessible step headers with 0-indexed `v-model` binding, `linear` step-skipping prevention, completed checkmarks, custom MDI icons, and inline `role="alert"` error diagnostics.',
      },
    },
  },
  argTypes: {
    steps: {
      control: 'object',
      description: 'Ordered array of `StepItem` definitions (required).',
      table: { category: 'Content' },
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
      description: 'Semantic Material 3 color intent applied to the active step indicator.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Directional layout of the step items.',
      table: { category: 'Layout' },
    },
    activeStep: {
      control: { type: 'number', min: 0 },
      description: 'Controlled 0-indexed active step.',
      table: { category: 'State' },
    },
    defaultActiveStep: {
      control: { type: 'number', min: 0 },
      description: 'Initial 0-indexed active step when uncontrolled.',
      table: { category: 'State' },
    },
    modelValue: {
      control: { type: 'number', min: 0 },
      description: 'Two-way `v-model` alias for `activeStep`.',
      table: { category: 'State' },
    },
    linear: {
      control: 'boolean',
      description: 'Prevents jumping more than one step ahead of the current step.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` attribute.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the stepper container (defaults to `"Stepper"`).',
      table: { category: 'Accessibility' },
    },
    onStepChange: {
      action: 'stepChange',
      description: 'Emitted with the 0-indexed step position when a step is selected.',
      table: { category: 'Events' },
    },
  },
  args: {
    steps: STEPS,
    defaultActiveStep: 1,
    orientation: 'horizontal',
    linear: false,
    color: 'primary',
    size: 'md',
    onStepChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Reactive `v-model` playground preserving deterministic step button click assertions.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicStepper },
    setup() {
      const activeStep = ref<number>(args.activeStep ?? args.defaultActiveStep ?? 1);
      watch(
        () => args.activeStep,
        (next) => {
          if (next !== undefined) activeStep.value = next;
        },
      );
      return { args, activeStep };
    },
    template: `
      <div class="d-flex flex-column ga-2">
        <MagicStepper v-bind="args" v-model="activeStep" />
        <span class="text-caption text-medium-emphasis">Active step index: {{ activeStep }}</span>
      </div>
    `,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');
    await userEvent.click(buttons[2]);
    await expect(args.onStepChange).toHaveBeenCalledWith(2);
  },
};

/**
 * Compares `horizontal` and `vertical` orientations, custom icons, and optional step labels.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicStepper },
    setup: () => ({
      horizontalSteps: STEPS,
      verticalSteps: [
        { id: 'schema', label: 'Buf Protobuf Schema', description: 'Define wire DTOs', icon: 'code', completed: true },
        { id: 'adapter', label: 'Vuetify Adapter', description: 'Map M3 props & emits', icon: 'widgets' },
        { id: 'vis', label: 'Visual Baselines', description: 'Capture Chromium snapshots', optional: true, optionalLabel: 'Recommended' },
      ] as StepItem[],
    }),
    template: `
      <div class="d-flex flex-column ga-6">
        <MagicStepper :steps="horizontalSteps" :active-step="1" orientation="horizontal" />
        <MagicStepper :steps="verticalSteps" :active-step="1" orientation="vertical" color="secondary" />
      </div>
    `,
  }),
};

/**
 * Exercises semantic `ColorIntent` palettes (`primary`, `secondary`, `tertiary`, `warning`) and size tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicStepper },
    setup: () => ({ steps: STEPS }),
    template: `
      <div class="d-flex flex-column ga-4">
        <MagicStepper :steps="steps" :active-step="1" color="primary" size="sm" />
        <MagicStepper :steps="steps" :active-step="1" color="secondary" size="md" />
        <MagicStepper :steps="steps" :active-step="1" color="tertiary" size="lg" />
        <MagicStepper :steps="steps" :active-step="1" color="warning" size="xl" />
      </div>
    `,
  }),
};

/**
 * Stateful `linear` wizard updating step completion checkmarks as the user advances with Next/Back controls.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicStepper, MagicButton },
    setup() {
      const activeStep = ref(0);
      const dynamicSteps = computed<StepItem[]>(() => [
        { id: 'account', label: 'Workspace', description: 'Configure org slug', completed: activeStep.value > 0 },
        { id: 'tokens', label: 'Design Tokens', description: 'Sync M3 palette', completed: activeStep.value > 1 },
        { id: 'publish', label: 'Publish', description: 'Deploy Storybook portal', completed: activeStep.value > 2 },
      ]);
      return { activeStep, dynamicSteps };
    },
    template: `
      <div class="d-flex flex-column ga-4">
        <MagicStepper v-model="activeStep" :steps="dynamicSteps" linear />
        <div class="d-flex align-center ga-2">
          <MagicButton
            label="Previous"
            size="sm"
            variant="outlined"
            :disabled="activeStep === 0"
            @click="activeStep = Math.max(0, activeStep - 1)"
          />
          <MagicButton
            label="Next Step"
            size="sm"
            variant="filled"
            :disabled="activeStep >= dynamicSteps.length - 1"
            @click="activeStep = Math.min(dynamicSteps.length - 1, activeStep + 1)"
          />
        </div>
      </div>
    `,
  }),
};

/**
 * Showcases `disabled` locked steps alongside `linear` skip prevention.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicStepper },
    setup: () => ({
      lockedSteps: [
        { id: 'a', label: 'Authenticated', description: 'Session verified', completed: true },
        { id: 'b', label: 'Staging Review', description: 'Awaiting CI checks' },
        { id: 'c', label: 'Production Cutover', description: 'Requires owner approval', disabled: true },
      ] as StepItem[],
    }),
    template: `<MagicStepper :steps="lockedSteps" :active-step="1" linear />`,
  }),
};

/**
 * Exercises inline `error` / `errorMessage` alert states, single-step flows, and long descriptions.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicStepper },
    setup: () => ({
      errorSteps: [
        { id: 'build', label: 'Build Artifacts', description: 'Compiled 42 modules', completed: true },
        {
          id: 'deploy',
          label: 'Deploy Release',
          description: 'Upload static bundle to Pages',
          error: true,
          status: 'error',
          errorMessage: 'Missing GITHUB_TOKEN environment credential.',
        },
        { id: 'notify', label: 'Notify Team', optional: true },
      ] as StepItem[],
    }),
    template: `<MagicStepper :steps="errorSteps" :active-step="1" orientation="vertical" />`,
  }),
};

/**
 * Composes `MagicStepper` with reactive step panel content views and custom MDI step icons.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicStepper },
    setup() {
      const activeStep = ref(0);
      const steps: StepItem[] = [
        { id: 'contracts', label: 'Contracts', icon: 'description', description: 'TypeScript interfaces' },
        { id: 'stories', label: 'Stories', icon: 'auto_stories', description: '8-story matrix' },
        { id: 'launch', label: 'Launch', icon: 'rocket_launch', description: 'GitHub Pages showcase' },
      ];
      const panelCopy = [
        'Step 1 Panel: Define shared Atomic Design contracts in @mono-magic/atomic-design-interfaces.',
        'Step 2 Panel: Author interactive Vuetify 3 stories with categorized Controls and dark-theme parity.',
        'Step 3 Panel: Publish unified polyglot showcase and coverage reports.',
      ];
      return { activeStep, steps, panelCopy };
    },
    template: `
      <div class="d-flex flex-column ga-4 pa-4 border rounded" style="max-width: 620px;">
        <MagicStepper v-model="activeStep" :steps="steps" color="tertiary" />
        <div class="pa-3 rounded bg-surface-light text-body-2">
          {{ panelCopy[activeStep] }}
        </div>
      </div>
    `,
  }),
};

/**
 * Verifies active, completed, pending, and error step indicators under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicStepper },
    setup: () => ({
      darkSteps: [
        { id: 'one', label: 'Initialized', completed: true },
        { id: 'two', label: 'Validating', description: 'Running suite' },
        { id: 'three', label: 'Gate Failed', error: true, errorMessage: 'Snapshot diff detected' },
      ] as StepItem[],
    }),
    template: `<MagicStepper :steps="darkSteps" :active-step="1" color="primary" />`,
  }),
};
