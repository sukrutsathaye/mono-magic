import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicSlider from './MagicSlider.vue';

/**
 * `MagicSlider` polymorphically switches between Vuetify 3's single-thumb `v-slider`
 * (`range: false`) and dual-thumb `v-range-slider` (`range: true`), supporting
 * continuous and stepped tracks, persistent `discrete` thumb bubbles, tick marks,
 * and custom `displayWith` value formatters.
 *
 * - **Modes**: Single value (`v-slider`) and dual-thumb `[startValue, endValue]` (`v-range-slider`).
 * - **Indicators**: `discrete` thumb value labels, `showTickMarks`, and `displayWith` formatting.
 * - **Sizes & Intents**: `xs`..`xl` track/thumb scales and all 7 semantic `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Sliders](https://m3.material.io/components/sliders/overview)
 *   - [Vuetify 3 Sliders (`v-slider`)](https://vuetifyjs.com/en/components/sliders/)
 *   - [Vuetify 3 Range Sliders (`v-range-slider`)](https://vuetifyjs.com/en/components/range-sliders/)
 */
const meta: Meta<typeof MagicSlider> = {
  title: 'Atoms/Slider',
  component: MagicSlider,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicSlider` unifies single-value and dual-thumb range sliders on top of Vuetify 3 `v-slider` and `v-range-slider`, supporting `v-model`, keyboard arrow stepping, `discrete` thumb callouts, `showTickMarks`, and `displayWith` label formatting.',
      },
    },
  },
  argTypes: {
    value: {
      control: 'number',
      description: 'Controlled numeric value in single-thumb mode.',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'object',
      description: 'Vue `v-model` binding (`number` or `[start, end]` tuple in `range` mode).',
      table: { category: 'State' },
    },
    startValue: {
      control: 'number',
      description: 'Lower thumb value when `range` is `true` and `modelValue` is omitted.',
      table: { category: 'State' },
    },
    endValue: {
      control: 'number',
      description: 'Upper thumb value when `range` is `true` and `modelValue` is omitted.',
      table: { category: 'State' },
    },
    min: {
      control: 'number',
      description: 'Minimum selectable track value.',
      table: { category: 'Behavior' },
    },
    max: {
      control: 'number',
      description: 'Maximum selectable track value.',
      table: { category: 'Behavior' },
    },
    step: {
      control: 'number',
      description: 'Granularity increment between selectable values.',
      table: { category: 'Behavior' },
    },
    range: {
      control: 'boolean',
      description: 'Switches internally from `v-slider` to dual-thumb `v-range-slider`.',
      table: { category: 'Behavior' },
    },
    disableRipple: {
      control: 'boolean',
      description: 'Suppresses Vuetify thumb focus/press ripple.',
      table: { category: 'Behavior' },
    },
    displayWith: {
      control: false,
      description: 'Optional `(value: number) => string` formatter for discrete thumb labels.',
      table: { category: 'Content' },
    },
    discrete: {
      control: 'boolean',
      description: 'Displays persistent value callout bubbles above slider thumbs.',
      table: { category: 'Appearance' },
    },
    showTickMarks: {
      control: 'boolean',
      description: 'Renders step tick marks along the slider track.',
      table: { category: 'Appearance' },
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
      description: 'Semantic Material 3 palette intent for active track and thumb.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token controlling track thickness and thumb diameter.',
      table: { category: 'Appearance' },
    },
    disabled: {
      control: 'boolean',
      description: 'Prevents thumb dragging or keyboard stepping and applies muted styling.',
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
      description: 'Accessible `aria-label` announced for the slider control.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted when the single value or `[start, end]` tuple changes.',
      table: { category: 'Events' },
    },
    'onUpdate:modelValue': {
      action: 'update:modelValue',
      description: 'Emitted for Vue `v-model` synchronization.',
      table: { category: 'Events' },
    },
  },
  args: {
    min: 0,
    max: 100,
    step: 5,
    value: 50,
    color: 'primary',
    size: 'md',
    discrete: true,
    showTickMarks: false,
    range: false,
    disableRipple: false,
    disabled: false,
    ariaLabel: 'Volume level',
    onChange: fn(),
    'onUpdate:modelValue': fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive single-thumb slider wired to Storybook Controls with keyboard arrow stepping verification.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicSlider },
    setup() {
      const current = ref<number>(
        typeof args.modelValue === 'number' ? args.modelValue : (args.value ?? 50),
      );
      watch(
        () => args.value,
        (next) => {
          if (typeof next === 'number') {
            current.value = next;
          }
        },
      );
      return { args, current };
    },
    template: `
      <div class="pt-6 px-4" style="max-width: 420px;">
        <MagicSlider v-bind="args" v-model="current" />
      </div>
    `,
  }),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider');
    await expect(slider).toHaveAttribute('aria-valuenow', '50');
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onChange).toHaveBeenCalledWith(55);
  },
};

/**
 * Compares continuous single slider, discrete + tick-mark stepped slider, and dual-thumb `range` slider.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicSlider },
    template: `
      <div class="d-flex flex-column ga-6 pt-6 px-4" style="max-width: 440px;">
        <div>
          <div class="text-caption mb-2">Continuous Single Slider</div>
          <MagicSlider :value="40" color="primary" aria-label="Continuous slider" />
        </div>
        <div>
          <div class="text-caption mb-4">Discrete Stepped With Tick Marks</div>
          <MagicSlider :value="60" :step="10" discrete show-tick-marks color="secondary" aria-label="Discrete stepped slider" />
        </div>
        <div>
          <div class="text-caption mb-4">Dual-Thumb Range Slider</div>
          <MagicSlider range :start-value="20" :end-value="80" :step="5" discrete color="tertiary" aria-label="Range slider" />
        </div>
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` track/thumb scales (`xs`..`xl`) and all 7 semantic `ColorIntent` tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicSlider },
    template: `
      <div class="d-flex flex-column ga-6 px-4" style="max-width: 440px;">
        <div class="d-flex flex-column ga-2">
          <MagicSlider size="xs" :value="30" aria-label="XS slider" />
          <MagicSlider size="sm" :value="45" aria-label="SM slider" />
          <MagicSlider size="md" :value="60" aria-label="MD slider" />
          <MagicSlider size="lg" :value="75" aria-label="LG slider" />
          <MagicSlider size="xl" :value="90" aria-label="XL slider" />
        </div>
        <div class="d-flex flex-column ga-2">
          <MagicSlider :value="65" color="primary" aria-label="Primary slider" />
          <MagicSlider :value="65" color="secondary" aria-label="Secondary slider" />
          <MagicSlider :value="65" color="tertiary" aria-label="Tertiary slider" />
          <MagicSlider :value="65" color="success" aria-label="Success slider" />
          <MagicSlider :value="65" color="warning" aria-label="Warning slider" />
          <MagicSlider :value="65" color="error" aria-label="Error slider" />
          <MagicSlider :value="65" color="neutral" aria-label="Neutral slider" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful volume and price-range controls with custom `displayWith` formatters and quick-step actions.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicSlider },
    setup() {
      const volume = ref(65);
      const priceRange = ref<[number, number]>([25, 75]);
      const formatPercent = (v: number) => `${v}%`;
      const formatDollar = (v: number) => `$${v}`;
      const bumpVolume = (delta: number) => {
        volume.value = Math.max(0, Math.min(100, volume.value + delta));
      };
      return { volume, priceRange, formatPercent, formatDollar, bumpVolume };
    },
    template: `
      <div class="d-flex flex-column ga-6 pa-4" style="max-width: 440px;">
        <div>
          <div class="d-flex justify-space-between align-center mb-4">
            <span class="text-subtitle-2">Volume: {{ volume }}%</span>
            <div class="d-flex ga-2">
              <v-btn size="x-small" variant="outlined" @click="bumpVolume(-10)">-10%</v-btn>
              <v-btn size="x-small" color="primary" @click="bumpVolume(10)">+10%</v-btn>
            </div>
          </div>
          <MagicSlider
            v-model="volume"
            :min="0"
            :max="100"
            :step="5"
            discrete
            show-tick-marks
            :display-with="formatPercent"
            color="primary"
            aria-label="Master volume"
          />
        </div>
        <div>
          <div class="text-subtitle-2 mb-4">
            Price Range: \${{ priceRange[0] }} – \${{ priceRange[1] }}
          </div>
          <MagicSlider
            v-model="priceRange"
            range
            :min="0"
            :max="100"
            :step="5"
            discrete
            :display-with="formatDollar"
            color="secondary"
            aria-label="Budget range"
          />
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Volume: 65%')).toBeInTheDocument();
    await expect(
      canvas.getByText(/Price Range: \$25 – \$75/),
    ).toBeInTheDocument();
    const sliders = canvas.getAllByRole('slider');
    await expect(sliders.length).toBeGreaterThanOrEqual(2);
    await userEvent.click(canvas.getByRole('button', { name: /\+10%/i }));
    await expect(canvas.getByText('Volume: 75%')).toBeInTheDocument();
  },
};

/**
 * Showcases `disabled` single-thumb and dual-thumb range sliders with discrete labels and ticks.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicSlider },
    template: `
      <div class="d-flex flex-column ga-6 pt-6 px-4" style="max-width: 420px;">
        <MagicSlider :value="45" discrete disabled aria-label="Disabled single slider" />
        <MagicSlider
          range
          :start-value="30"
          :end-value="70"
          :step="10"
          discrete
          show-tick-marks
          disabled
          aria-label="Disabled range slider"
        />
      </div>
    `,
  }),
};

/**
 * Exercises `0%` and `100%` extremes, negative-to-positive temperature bounds, and fractional steps.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicSlider },
    setup() {
      const formatCelsius = (v: number) => `${v}°C`;
      const formatZoom = (v: number) => `${v.toFixed(1)}x`;
      return { formatCelsius, formatZoom };
    },
    template: `
      <div class="d-flex flex-column ga-6 pt-6 px-4" style="max-width: 440px;">
        <div>
          <div class="text-caption mb-4">Minimum (0) & Maximum (100) Bounds</div>
          <MagicSlider range :start-value="0" :end-value="100" discrete color="warning" aria-label="Full bounds range" />
        </div>
        <div>
          <div class="text-caption mb-4">Negative Domain (-20°C to +40°C)</div>
          <MagicSlider :min="-20" :max="40" :step="5" :value="-5" discrete :display-with="formatCelsius" color="error" aria-label="Thermal threshold" />
        </div>
        <div>
          <div class="text-caption mb-4">Fractional Step (0.5x – 3.0x, step 0.5)</div>
          <MagicSlider :min="0.5" :max="3" :step="0.5" :value="1.5" discrete show-tick-marks :display-with="formatZoom" color="tertiary" aria-label="Zoom scale" />
        </div>
      </div>
    `,
  }),
};

/**
 * Composes `MagicSlider` alongside leading/trailing media icons inside an audio mixer card.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicSlider },
    setup() {
      const gain = ref(72);
      const freq = ref<[number, number]>([120, 840]);
      const formatHz = (v: number) => `${v}Hz`;
      return { gain, freq, formatHz };
    },
    template: `
      <v-sheet border rounded="lg" class="pa-4 d-flex flex-column ga-4" style="max-width: 440px;">
        <div class="text-subtitle-2">Studio Audio Filter</div>
        <div class="d-flex align-center ga-3">
          <v-icon icon="mdi-volume-low" size="small" />
          <div class="flex-grow-1 pt-2">
            <MagicSlider v-model="gain" color="primary" size="sm" aria-label="Output gain" />
          </div>
          <v-icon icon="mdi-volume-high" size="small" />
          <span class="text-caption font-weight-medium" style="min-width: 36px;">{{ gain }}%</span>
        </div>
        <div class="pt-4">
          <div class="text-caption mb-4">Bandpass Cutoff ({{ freq[0] }}Hz – {{ freq[1] }}Hz)</div>
          <MagicSlider
            v-model="freq"
            range
            :min="20"
            :max="1000"
            :step="20"
            discrete
            :display-with="formatHz"
            color="secondary"
            aria-label="Bandpass frequency"
          />
        </div>
      </v-sheet>
    `,
  }),
};

/**
 * Verifies active track, inactive rail, tick marks, and discrete callouts under the Material 3 dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicSlider },
    template: `
      <div class="d-flex flex-column ga-6 pt-6 px-4" style="max-width: 420px;">
        <MagicSlider :value="65" :step="5" discrete color="primary" aria-label="Dark single slider" />
        <MagicSlider
          range
          :start-value="25"
          :end-value="80"
          :step="5"
          discrete
          show-tick-marks
          color="secondary"
          aria-label="Dark range slider"
        />
      </div>
    `,
  }),
};
