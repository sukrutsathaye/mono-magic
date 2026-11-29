import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, within } from 'storybook/test';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicRating from './MagicRating.vue';

/**
 * `MagicRating` wraps Vuetify 3's `v-rating` with optional field labeling, formatted
 * numeric score readout (`showValue`), review count suffix (`reviewCount`), half-star
 * increments (`precision: 0.5`), and custom MDI filled/empty icon glyphs.
 *
 * - **Vuetify Primitives**: `v-rating` with hover preview and half-increment support.
 * - **Precision**: Whole-unit (`1`) or half-unit (`0.5`) star increments.
 * - **References**:
 *   - [Material 3 Icons & Selection Patterns](https://m3.material.io/styles/icons/overview)
 *   - [Vuetify 3 Ratings (`v-rating`)](https://vuetifyjs.com/en/components/ratings/)
 */
const meta: Meta<typeof MagicRating> = {
  title: 'Molecules/Rating',
  component: MagicRating,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicRating` pairs Vuetify 3 `v-rating` with two-way `v-model` support, optional score and review-count badges, read-only summary display, and customizable MDI icons.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Optional leading text label rendered before the rating icons.',
      table: { category: 'Content' },
    },
    reviewCount: {
      control: { type: 'number', min: 0 },
      description: 'Optional parenthesized review count rendered after the score.',
      table: { category: 'Content' },
    },
    icon: {
      control: 'text',
      description: 'MDI icon name used for filled rating units.',
      table: { category: 'Content' },
    },
    emptyIcon: {
      control: 'text',
      description: 'MDI icon name used for unselected rating units.',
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
      description: 'Semantic Material 3 color intent applied to active icons.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    value: {
      control: { type: 'number', min: 0, max: 10, step: 0.5 },
      description: 'Controlled rating score.',
      table: { category: 'State' },
    },
    defaultValue: {
      control: { type: 'number', min: 0, max: 10, step: 0.5 },
      description: 'Initial rating score when uncontrolled.',
      table: { category: 'State' },
    },
    modelValue: {
      control: { type: 'number', min: 0, max: 10, step: 0.5 },
      description: 'Two-way `v-model` alias for `value`.',
      table: { category: 'State' },
    },
    readOnly: {
      control: 'boolean',
      description: 'Locks the rating to non-interactive display without muted opacity.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables interaction and applies muted styling.',
      table: { category: 'State' },
    },
    max: {
      control: { type: 'number', min: 1, max: 10 },
      description: 'Total number of rating icons rendered.',
      table: { category: 'Behavior' },
    },
    precision: {
      control: 'select',
      options: [0.5, 1],
      description: 'Step granularity (`1` for whole stars, `0.5` for half increments).',
      table: { category: 'Behavior' },
    },
    showValue: {
      control: 'boolean',
      description: 'Displays the formatted numeric rating alongside the icons.',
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
      description: 'Accessible `aria-label` override for the rating group.',
      table: { category: 'Accessibility' },
    },
    onChange: {
      action: 'change',
      description: 'Emitted when the user selects a new numeric rating.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Rating',
    value: 4.5,
    max: 5,
    precision: 0.5,
    readOnly: false,
    disabled: false,
    showValue: true,
    reviewCount: 42,
    icon: 'star',
    emptyIcon: 'star_border',
    color: 'warning',
    size: 'md',
    onChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Reactive `v-model` playground verifying formatted half-star numeric score rendering.
 */
export const Default: Story = {
  render: (args) => ({
    components: { MagicRating },
    setup() {
      const score = ref<number>(args.value ?? 4.5);
      watch(
        () => args.value,
        (next) => {
          if (next !== undefined) score.value = next;
        },
      );
      return { args, score };
    },
    template: `<MagicRating v-bind="args" v-model="score" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('4.5')).toBeTruthy();
  },
};

/**
 * Compares whole-star vs half-star precision, custom heart glyphs, and numeric/review badges.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicRating },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicRating label="Whole Stars" :value="4" :precision="1" show-value />
        <MagicRating label="Half Increments" :value="4.5" :precision="0.5" show-value :review-count="128" />
        <MagicRating
          label="Custom Heart Icons"
          :value="5"
          icon="heart"
          empty-icon="heart-outline"
          color="error"
          show-value
        />
        <MagicRating :value="3" :show-value="false" aria-label="Compact unlabeled rating" />
      </div>
    `,
  }),
};

/**
 * Showcases semantic `ColorIntent` palettes and atomic size configurations.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicRating },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicRating label="Warning (Default)" :value="4.5" :precision="0.5" color="warning" size="xs" show-value />
        <MagicRating label="Primary" :value="4" color="primary" size="sm" show-value />
        <MagicRating label="Secondary" :value="3.5" :precision="0.5" color="secondary" size="md" show-value />
        <MagicRating label="Success" :value="5" color="success" size="lg" show-value />
        <MagicRating label="Error" :value="2" color="error" size="xl" show-value />
      </div>
    `,
  }),
};

/**
 * Stateful interactive rating widget with live `v-model` updates and quick-set controls.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicRating, MagicButton },
    setup() {
      const rating = ref(3.5);
      return { rating };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicRating
          v-model="rating"
          label="Your Feedback"
          :precision="0.5"
          show-value
        />
        <div class="d-flex ga-2 align-center">
          <MagicButton label="Set 5.0" size="xs" variant="tonal" color="success" @click="rating = 5" />
          <MagicButton label="Clear (0)" size="xs" variant="outlined" color="neutral" @click="rating = 0" />
          <span class="text-caption text-medium-emphasis">Current score: {{ rating.toFixed(1) }} / 5.0</span>
        </div>
      </div>
    `,
  }),
};

/**
 * Contrasts non-interactive `readOnly` display against muted `disabled` state.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicRating },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicRating label="Read-Only Summary" :value="4.5" :precision="0.5" read-only show-value :review-count="842" />
        <MagicRating label="Disabled Input" :value="3" disabled show-value />
      </div>
    `,
  }),
};

/**
 * Exercises 0-star unrated state, 0 reviews, and extended 10-star scale (`max: 10`).
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicRating },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicRating label="No Reviews Yet" :value="0" :review-count="0" show-value />
        <MagicRating label="10-Point NPS Score" :value="8.5" :max="10" :precision="0.5" color="primary" show-value />
      </div>
    `,
  }),
};

/**
 * Composes multiple read-only `MagicRating` rows into a package quality scorecard.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicRating },
    template: `
      <div class="d-flex flex-column ga-2 pa-4 border rounded" style="max-width: 380px;">
        <div class="text-subtitle-1 font-weight-bold">Library Quality Breakdown</div>
        <MagicRating label="Accessibility" :value="5" read-only show-value color="success" />
        <MagicRating label="Type Safety" :value="4.5" :precision="0.5" read-only show-value color="primary" />
        <MagicRating label="Visual Parity" :value="4.5" :precision="0.5" read-only show-value :review-count="1280" />
      </div>
    `,
  }),
};

/**
 * Verifies star icon contrast and text legibility under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicRating },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicRating label="Overall" :value="4.5" :precision="0.5" show-value :review-count="310" />
        <MagicRating label="Favorites" :value="5" icon="heart" empty-icon="heart-outline" color="error" read-only show-value />
      </div>
    `,
  }),
};
