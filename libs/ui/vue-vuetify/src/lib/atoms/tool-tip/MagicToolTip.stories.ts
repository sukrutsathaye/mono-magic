import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { ToolTipPosition } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../button/MagicButton.vue';
import MagicToolTip from './MagicToolTip.vue';

/**
 * `MagicToolTip` wraps Vuetify 3's `v-tooltip` behind `ToolTipAtomProps`,
 * supporting all 6 placements (`above`, `below`, `left`, `right`, `before`,
 * `after`), hover/touch gesture modes, configurable show/hide delays, controlled
 * `v-model` state, and custom default-slot trigger elements.
 *
 * - **Placements**: `above`, `below`, `left`, `right`, `before`, `after`.
 * - **Touch Gestures**: `auto`, `on`, `off`.
 * - **References**:
 *   - [Material 3 Tooltips](https://m3.material.io/components/tooltips/overview)
 *   - [Vuetify 3 Tooltips (`v-tooltip`)](https://vuetifyjs.com/en/components/tooltips/)
 */
const meta: Meta<typeof MagicToolTip> = {
  title: 'Atoms/ToolTip',
  component: MagicToolTip,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicToolTip` renders accessible contextual hints via Vuetify 3 `v-tooltip` across 6 placements, delay timings, touch-gesture modes, and controlled `v-model` visibility.',
      },
    },
  },
  argTypes: {
    message: {
      control: 'text',
      description: 'Tooltip text displayed when active.',
      table: { category: 'Content' },
    },
    label: {
      control: 'text',
      description: 'Fallback trigger button label when no default slot is provided.',
      table: { category: 'Content' },
    },
    position: {
      control: 'select',
      options: ['above', 'below', 'left', 'right', 'before', 'after'],
      description: 'Preferred tooltip placement relative to the trigger.',
      table: { category: 'Layout' },
    },
    touchGestures: {
      control: 'select',
      options: ['auto', 'on', 'off'],
      description: 'Controls hover vs. click/touch trigger activation.',
      table: { category: 'Behavior' },
    },
    showDelay: {
      control: 'number',
      description: 'Delay in milliseconds before showing the tooltip.',
      table: { category: 'Behavior' },
    },
    hideDelay: {
      control: 'number',
      description: 'Delay in milliseconds before hiding the tooltip.',
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: 'Suppresses tooltip display when true.',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'boolean',
      description: 'Controlled open visibility (`v-model`).',
      table: { category: 'State' },
    },
    onOpen: {
      action: 'open',
      description: 'Emitted when the tooltip opens.',
      table: { category: 'Events' },
    },
    onClose: {
      action: 'close',
      description: 'Emitted when the tooltip closes.',
      table: { category: 'Events' },
    },
  },
  args: {
    message: 'Save changes to workspace',
    label: 'Hover me',
    position: 'above',
    showDelay: 0,
    hideDelay: 0,
    touchGestures: 'auto',
    disabled: false,
    onOpen: fn(),
    onClose: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Hover me')).toBeInTheDocument();
  },
};

/**
 * Showcases all 6 placement directions (`above`, `below`, `left`, `right`, `before`, `after`).
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicToolTip, MagicButton },
    setup() {
      const positions: ToolTipPosition[] = [
        'above',
        'below',
        'left',
        'right',
        'before',
        'after',
      ];
      return { positions };
    },
    template: `
      <div class="d-flex flex-wrap ga-4 pa-6 justify-center">
        <MagicToolTip
          v-for="pos in positions"
          :key="pos"
          :position="pos"
          :message="'Placed ' + pos"
        >
          <MagicButton variant="tonal" :label="pos" />
        </MagicToolTip>
      </div>
    `,
  }),
};

/**
 * Demonstrates tooltip triggers across button sizes and semantic colors.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicToolTip, MagicButton },
    template: `
      <div class="d-flex flex-wrap ga-3 align-center pa-4">
        <MagicToolTip message="Primary action hint">
          <MagicButton label="Primary (sm)" size="sm" color="primary" />
        </MagicToolTip>
        <MagicToolTip message="Success status hint" position="below">
          <MagicButton label="Success (md)" size="md" color="success" />
        </MagicToolTip>
        <MagicToolTip message="Warning alert hint" position="right">
          <MagicButton label="Warning (lg)" size="lg" color="warning" />
        </MagicToolTip>
      </div>
    `,
  }),
};

/**
 * Controlled `v-model` open toggle and live placement switcher with `play` verification.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicToolTip, MagicButton },
    setup() {
      const open = ref(false);
      const position = ref<ToolTipPosition>('above');
      const positions: ToolTipPosition[] = [
        'above',
        'below',
        'left',
        'right',
        'before',
        'after',
      ];
      const events = ref(0);
      return { open, position, positions, events };
    },
    template: `
      <div class="d-flex flex-column ga-4 pa-4 align-start">
        <div class="d-flex flex-wrap ga-2 align-center">
          <MagicButton
            :label="open ? 'Hide Tooltip' : 'Show Tooltip'"
            color="primary"
            @click="open = !open"
          />
          <MagicButton
            v-for="pos in positions"
            :key="pos"
            :label="pos"
            :variant="position === pos ? 'filled' : 'outlined'"
            size="sm"
            @click="position = pos"
          />
        </div>
        <div class="pa-4">
          <MagicToolTip
            v-model="open"
            :position="position"
            :message="'Controlled tooltip (' + position + ')'"
            @open="events += 1"
          >
            <MagicButton variant="elevated" color="tertiary" label="Target Element" />
          </MagicToolTip>
        </div>
        <div class="text-caption">
          Open: {{ open }} | Position: {{ position }} | Open events: {{ events }}
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Open: false \| Position: above/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'below' }));
    await userEvent.click(canvas.getByRole('button', { name: /Show Tooltip/i }));
    await expect(canvas.getByText(/Open: true \| Position: below/)).toBeInTheDocument();
  },
};

/**
 * Showcases delayed activation, click/touch gesture mode, and suppressed disabled tooltips.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicToolTip, MagicButton },
    template: `
      <div class="d-flex flex-wrap ga-4 pa-4">
        <MagicToolTip message="Appears after 400ms" :show-delay="400" :hide-delay="200">
          <MagicButton variant="outlined" label="Delayed (400ms)" />
        </MagicToolTip>
        <MagicToolTip message="Tap to toggle tooltip" touch-gestures="on">
          <MagicButton variant="outlined" label="Click / Touch Toggle" color="secondary" />
        </MagicToolTip>
        <MagicToolTip message="Hidden when disabled" disabled>
          <MagicButton variant="outlined" label="Disabled Tooltip" />
        </MagicToolTip>
      </div>
    `,
  }),
};

/**
 * Exercises empty-message suppression and long descriptive tooltip copy.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicToolTip, MagicButton },
    template: `
      <div class="d-flex flex-wrap ga-4 pa-4">
        <MagicToolTip message="">
          <MagicButton variant="text" label="Empty Message (Suppressed)" />
        </MagicToolTip>
        <MagicToolTip message="Long contextual explanation detailing keyboard shortcuts and permission constraints">
          <MagicButton variant="outlined" color="error" label="Long Tooltip Copy" />
        </MagicToolTip>
      </div>
    `,
  }),
};

/**
 * Composes `MagicToolTip` around icon-only buttons and custom inline badge triggers.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicToolTip, MagicButton },
    template: `
      <div class="d-flex flex-wrap ga-4 align-center pa-4">
        <MagicToolTip message="Add to favorites">
          <MagicButton label="Favorite" kind="icon" leading-icon="heart" color="error" variant="tonal" />
        </MagicToolTip>
        <MagicToolTip message="Workspace synced 2m ago" position="below">
          <span class="px-3 py-1 rounded bg-surface-variant text-caption">Hover status pill</span>
        </MagicToolTip>
      </div>
    `,
  }),
};

/**
 * Verifies tooltip trigger contrast under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicToolTip, MagicButton },
    template: `
      <div class="d-flex flex-wrap ga-4 pa-4">
        <MagicToolTip message="Dark theme tooltip" position="above">
          <MagicButton label="Dark Target" variant="tonal" color="primary" />
        </MagicToolTip>
        <MagicToolTip message="Secondary action" position="below">
          <MagicButton label="Secondary" variant="outlined" color="secondary" />
        </MagicToolTip>
      </div>
    `,
  }),
};
