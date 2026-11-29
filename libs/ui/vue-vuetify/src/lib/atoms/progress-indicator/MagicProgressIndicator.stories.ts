import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import MagicProgressIndicator from './MagicProgressIndicator.vue';

/**
 * `MagicProgressIndicator` polymorphically switches between Vuetify 3's `v-progress-linear`
 * (`type="bar"`) and `v-progress-circular` (`type="spinner"`), automatically clamping
 * percentages to `[0, 100]` and exposing accessible `role="progressbar"` ARIA attributes.
 *
 * - **Types**: `bar` (`v-progress-linear`) and `spinner` (`v-progress-circular`).
 * - **Modes**: `determinate`, `indeterminate`, `buffer` (streamed linear buffer), and `query` (reverse indeterminate).
 * - **Sizes & Intents**: `xs`..`xl` (with optional `diameter` and `strokeWidth` overrides) and 7 `ColorIntent` tokens.
 * - **References**:
 *   - [Material 3 Progress Indicators](https://m3.material.io/components/progress-indicators/overview)
 *   - [Vuetify 3 Progress Linear (`v-progress-linear`)](https://vuetifyjs.com/en/components/progress-linear/)
 *   - [Vuetify 3 Progress Circular (`v-progress-circular`)](https://vuetifyjs.com/en/components/progress-circular/)
 */
const meta: Meta<typeof MagicProgressIndicator> = {
  title: 'Atoms/ProgressIndicator',
  component: MagicProgressIndicator,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicProgressIndicator` unifies linear bars and circular spinners on top of Vuetify 3 `v-progress-linear` and `v-progress-circular`, supporting determinate/buffer/indeterminate/query modes, safe `[0, 100]` clamping, and accessible ARIA progressbar semantics.',
      },
    },
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['bar', 'spinner'],
      description: 'Selects linear bar (`v-progress-linear`) or circular spinner (`v-progress-circular`).',
      table: { category: 'Appearance' },
    },
    mode: {
      control: 'select',
      options: ['determinate', 'indeterminate', 'buffer', 'query'],
      description: 'Determines determinate progress vs buffer, indeterminate, or reverse query animation.',
      table: { category: 'Behavior' },
    },
    value: {
      control: { type: 'range', min: 0, max: 100 },
      description: 'Primary completion percentage (`0`–`100`, automatically clamped).',
      table: { category: 'State' },
    },
    bufferValue: {
      control: { type: 'range', min: 0, max: 100 },
      description: 'Secondary buffered percentage (`0`–`100`) displayed when `mode="buffer"`.',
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
      description: 'Semantic Material 3 palette intent.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token controlling bar height or spinner diameter.',
      table: { category: 'Appearance' },
    },
    strokeWidth: {
      control: 'number',
      description: 'Explicit pixel override for bar height or circular stroke width.',
      table: { category: 'Appearance' },
    },
    diameter: {
      control: 'number',
      description: 'Explicit pixel diameter override when `type="spinner"`.',
      table: { category: 'Layout' },
    },
    disabled: {
      control: 'boolean',
      description: 'Applies muted 50% opacity to indicate paused or inactive progress.',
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
      description: 'Accessible `aria-label` announced for `role="progressbar"`.',
      table: { category: 'Accessibility' },
    },
  },
  args: {
    type: 'bar',
    mode: 'determinate',
    value: 60,
    bufferValue: 80,
    color: 'primary',
    size: 'md',
    disabled: false,
    ariaLabel: 'Upload progress',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default determinate linear progress bar verifying `role="progressbar"` and `aria-valuenow`.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const progressbar = canvas.getByRole('progressbar', {
      name: /Upload progress/i,
    });
    await expect(progressbar).toBeInTheDocument();
    await expect(progressbar).toHaveAttribute('aria-valuenow', '60');
  },
};

/**
 * Showcases `bar` and `spinner` types across `determinate`, `buffer`, `indeterminate`, and `query` modes.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicProgressIndicator },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 480px;">
        <div>
          <div class="text-caption mb-1">Linear Determinate (65%)</div>
          <MagicProgressIndicator type="bar" mode="determinate" :value="65" color="primary" aria-label="Determinate bar" />
        </div>
        <div>
          <div class="text-caption mb-1">Linear Buffer (45% / 80%)</div>
          <MagicProgressIndicator type="bar" mode="buffer" :value="45" :buffer-value="80" color="secondary" aria-label="Buffer bar" />
        </div>
        <div>
          <div class="text-caption mb-1">Linear Indeterminate & Query</div>
          <div class="d-flex flex-column ga-2">
            <MagicProgressIndicator type="bar" mode="indeterminate" color="tertiary" aria-label="Indeterminate bar" />
            <MagicProgressIndicator type="bar" mode="query" color="warning" aria-label="Query bar" />
          </div>
        </div>
        <div class="d-flex flex-wrap ga-6 align-center pt-2">
          <MagicProgressIndicator type="spinner" mode="determinate" :value="25" color="primary" aria-label="25 percent spinner" />
          <MagicProgressIndicator type="spinner" mode="determinate" :value="75" color="success" aria-label="75 percent spinner" />
          <MagicProgressIndicator type="spinner" mode="indeterminate" color="tertiary" aria-label="Indeterminate spinner" />
        </div>
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` scales (`xs`..`xl`) and all 7 semantic `ColorIntent` tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicProgressIndicator },
    template: `
      <div class="d-flex flex-column ga-5" style="max-width: 480px;">
        <div class="d-flex flex-column ga-2">
          <MagicProgressIndicator type="bar" size="xs" :value="30" aria-label="XS bar" />
          <MagicProgressIndicator type="bar" size="sm" :value="45" aria-label="SM bar" />
          <MagicProgressIndicator type="bar" size="md" :value="60" aria-label="MD bar" />
          <MagicProgressIndicator type="bar" size="lg" :value="75" aria-label="LG bar" />
          <MagicProgressIndicator type="bar" size="xl" :value="90" aria-label="XL bar" />
        </div>
        <div class="d-flex flex-wrap ga-4 align-center">
          <MagicProgressIndicator type="spinner" size="xs" :value="70" color="primary" aria-label="XS spinner" />
          <MagicProgressIndicator type="spinner" size="sm" :value="70" color="secondary" aria-label="SM spinner" />
          <MagicProgressIndicator type="spinner" size="md" :value="70" color="tertiary" aria-label="MD spinner" />
          <MagicProgressIndicator type="spinner" size="lg" :value="70" color="success" aria-label="LG spinner" />
          <MagicProgressIndicator type="spinner" size="xl" :value="70" color="warning" aria-label="XL spinner" />
        </div>
        <div class="d-flex flex-column ga-2">
          <MagicProgressIndicator type="bar" :value="70" color="primary" aria-label="Primary" />
          <MagicProgressIndicator type="bar" :value="70" color="secondary" aria-label="Secondary" />
          <MagicProgressIndicator type="bar" :value="70" color="tertiary" aria-label="Tertiary" />
          <MagicProgressIndicator type="bar" :value="70" color="success" aria-label="Success" />
          <MagicProgressIndicator type="bar" :value="70" color="warning" aria-label="Warning" />
          <MagicProgressIndicator type="bar" :value="70" color="error" aria-label="Error" />
          <MagicProgressIndicator type="bar" :value="70" color="neutral" aria-label="Neutral" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful progress stepper updating synchronized linear and circular indicators via user controls.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicProgressIndicator },
    setup() {
      const progress = ref(35);
      const step = (delta: number) => {
        progress.value = Math.max(0, Math.min(100, progress.value + delta));
      };
      return { progress, step };
    },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 420px;">
        <MagicProgressIndicator type="bar" :value="progress" color="primary" size="lg" aria-label="Linear step progress" />
        <div class="d-flex align-center ga-4">
          <MagicProgressIndicator type="spinner" :value="progress" color="secondary" :diameter="48" aria-label="Circular step progress" />
          <div class="d-flex ga-2">
            <v-btn size="small" variant="outlined" @click="step(-15)">-15%</v-btn>
            <v-btn size="small" color="primary" @click="step(15)">+15%</v-btn>
            <v-btn size="small" variant="tonal" @click="progress = 0">Reset</v-btn>
          </div>
        </div>
        <div class="text-caption">Progress: {{ progress }}%</div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Progress: 35%/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: /\+15%/i }));
    await expect(canvas.getByText(/Progress: 50%/)).toBeInTheDocument();
  },
};

/**
 * Demonstrates paused `disabled` linear and circular indicators alongside active `indeterminate` spinners.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicProgressIndicator },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 420px;">
        <MagicProgressIndicator type="bar" :value="55" disabled aria-label="Paused bar" />
        <div class="d-flex flex-wrap ga-4 align-center">
          <MagicProgressIndicator type="spinner" :value="55" disabled aria-label="Paused spinner" />
          <MagicProgressIndicator type="spinner" mode="indeterminate" color="primary" aria-label="Active loading spinner" />
        </div>
      </div>
    `,
  }),
};

/**
 * Verifies boundary clamping (`0%`, `100%`, negative `-25` -> `0`, overflow `145` -> `100`)
 * and custom `diameter` / `strokeWidth` overrides.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicProgressIndicator },
    template: `
      <div class="d-flex flex-column ga-4" style="max-width: 440px;">
        <div>
          <div class="text-caption mb-1">0% & Negative Clamped (-25 -> 0%)</div>
          <MagicProgressIndicator type="bar" :value="-25" color="neutral" aria-label="Clamped zero" />
        </div>
        <div>
          <div class="text-caption mb-1">100% & Overflow Clamped (145 -> 100%)</div>
          <MagicProgressIndicator type="bar" :value="145" color="error" aria-label="Clamped max" />
        </div>
        <div class="d-flex flex-wrap ga-4 align-center">
          <MagicProgressIndicator
            type="spinner"
            :value="88"
            :diameter="64"
            :stroke-width="8"
            color="error"
            aria-label="Quota critical spinner"
          />
          <span class="text-caption">Custom 64px diameter / 8px stroke</span>
        </div>
      </div>
    `,
  }),
};

/**
 * Composes linear and circular progress indicators inside a storage quota and artifact upload card.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicProgressIndicator },
    template: `
      <v-sheet border rounded="lg" class="pa-4 d-flex flex-column ga-3" style="max-width: 400px;">
        <div class="d-flex justify-space-between align-center">
          <div class="d-flex align-center ga-3">
            <MagicProgressIndicator type="spinner" :value="82" size="sm" color="warning" aria-label="Storage usage" />
            <div>
              <div class="text-subtitle-2">Artifact Cache Quota</div>
              <div class="text-caption">8.2 GB of 10 GB used</div>
            </div>
          </div>
          <v-chip size="small" color="warning" variant="tonal">82%</v-chip>
        </div>
        <MagicProgressIndicator type="bar" :value="82" color="warning" size="md" aria-label="Quota bar" />
      </v-sheet>
    `,
  }),
};

/**
 * Verifies track background and active indicator contrast under the Material 3 dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicProgressIndicator },
    template: `
      <div class="d-flex flex-column ga-4 pa-2" style="max-width: 420px;">
        <MagicProgressIndicator type="bar" :value="68" color="primary" size="lg" aria-label="Dark primary bar" />
        <MagicProgressIndicator type="bar" mode="buffer" :value="45" :buffer-value="80" color="secondary" aria-label="Dark buffer bar" />
        <div class="d-flex flex-wrap ga-4 align-center">
          <MagicProgressIndicator type="spinner" :value="75" color="success" aria-label="Dark success spinner" />
          <MagicProgressIndicator type="spinner" :value="90" color="error" aria-label="Dark error spinner" />
        </div>
      </div>
    `,
  }),
};
