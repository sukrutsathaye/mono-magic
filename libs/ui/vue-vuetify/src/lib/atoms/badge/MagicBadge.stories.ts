import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import MagicBadge from './MagicBadge.vue';

/**
 * `MagicBadge` wraps Vuetify 3's `v-badge` to display status dots, unread counts,
 * and short status labels anchored to icons, text labels, or custom slotted elements.
 *
 * - **Modes**: Counter/text badge (`content` provided) or compact status dot (`content` omitted/empty).
 * - **Positions**: `above after`, `above before`, `below after`, `below before`, `above`, `below`, `before`, `after`.
 * - **Layout**: Overlapping corner anchor (`overlap: true`) or floating offset (`overlap: false`).
 * - **References**:
 *   - [Material 3 Badges](https://m3.material.io/components/badges/overview)
 *   - [Vuetify 3 Badges (`v-badge`)](https://vuetifyjs.com/en/components/badges/)
 */
const meta: Meta<typeof MagicBadge> = {
  title: 'Atoms/Badge',
  component: MagicBadge,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicBadge` renders Material 3 notification counters and presence dots on top of Vuetify 3 `v-badge`, supporting 8 anchor positions, screen-reader `description` text, icon/label fallbacks, and custom default slot targets.',
      },
    },
  },
  argTypes: {
    content: {
      control: 'text',
      description:
        'Numeric or short text value displayed inside the badge; omit or pass empty string to render a compact dot.',
      table: { category: 'Content' },
    },
    label: {
      control: 'text',
      description:
        'Fallback anchor text rendered when no default slot or `icon` is provided.',
      table: { category: 'Content' },
    },
    icon: {
      control: 'text',
      description:
        'MDI icon name rendered as the anchor glyph when no default slot is supplied.',
      table: { category: 'Content' },
    },
    description: {
      control: 'text',
      description:
        'Screen-reader-only announcement describing the badge meaning (e.g., `"4 unread notifications"`).',
      table: { category: 'Accessibility' },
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
      description: 'Semantic Material 3 palette intent for the badge indicator.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token controlling anchor icon scale.',
      table: { category: 'Appearance' },
    },
    position: {
      control: 'select',
      options: [
        'above after',
        'above before',
        'below after',
        'below before',
        'above',
        'below',
        'before',
        'after',
      ],
      description: 'Logical placement of the badge relative to its anchor content.',
      table: { category: 'Layout' },
    },
    overlap: {
      control: 'boolean',
      description:
        'When `true`, overlaps the corner of the anchor element; when `false`, floats outside the bounds.',
      table: { category: 'Layout' },
    },
    hidden: {
      control: 'boolean',
      description: 'Hides the badge indicator while keeping the anchor element visible.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Applies muted disabled styling and sets `aria-disabled="true"`.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id` on the badge wrapper.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override on the badge wrapper.',
      table: { category: 'Accessibility' },
    },
  },
  args: {
    content: 4,
    label: 'Notifications',
    color: 'primary',
    size: 'md',
    position: 'above after',
    overlap: true,
    hidden: false,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default badge playground wired to Storybook Controls with DOM verification of anchor label and badge count.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Notifications')).toBeInTheDocument();
    await expect(canvas.getByText('4')).toBeInTheDocument();
  },
};

/**
 * Side-by-side comparison of numeric counter badges, status dot badges, overlap vs floating offsets,
 * and all 8 logical anchor positions.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicBadge },
    template: `
      <div class="d-flex flex-column ga-6 pa-4">
        <div class="d-flex flex-wrap ga-6 align-center">
          <MagicBadge :content="8" icon="bell" color="primary" aria-label="Counter badge" />
          <MagicBadge content="NEW" label="Updates" color="tertiary" />
          <MagicBadge icon="wifi" color="success" aria-label="Dot badge" />
          <MagicBadge :content="3" label="Overlap" :overlap="true" color="secondary" />
          <MagicBadge :content="3" label="Floating" :overlap="false" color="secondary" />
        </div>
        <div class="d-flex flex-wrap ga-8 align-center pt-2">
          <MagicBadge content="1" position="above after" label="Above After" />
          <MagicBadge content="2" position="above before" label="Above Before" />
          <MagicBadge content="3" position="below after" label="Below After" />
          <MagicBadge content="4" position="below before" label="Below Before" />
          <MagicBadge content="5" position="above" label="Above" />
          <MagicBadge content="6" position="below" label="Below" />
          <MagicBadge content="7" position="before" label="Before" />
          <MagicBadge content="8" position="after" label="After" />
        </div>
      </div>
    `,
  }),
};

/**
 * Exercises all 5 `AtomicSize` anchor presets (`xs`..`xl`) and all 7 semantic `ColorIntent` tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicBadge },
    template: `
      <div class="d-flex flex-column ga-6 pa-4">
        <div class="d-flex flex-wrap ga-6 align-center">
          <MagicBadge content="1" size="xs" icon="bell" aria-label="XS badge" />
          <MagicBadge content="2" size="sm" icon="bell" aria-label="SM badge" />
          <MagicBadge content="3" size="md" icon="bell" aria-label="MD badge" />
          <MagicBadge content="4" size="lg" icon="bell" aria-label="LG badge" />
          <MagicBadge content="5" size="xl" icon="bell" aria-label="XL badge" />
        </div>
        <div class="d-flex flex-wrap ga-6 align-center">
          <MagicBadge content="3" color="primary" icon="email" aria-label="Primary" />
          <MagicBadge content="7" color="secondary" icon="chat" aria-label="Secondary" />
          <MagicBadge content="2" color="tertiary" icon="star" aria-label="Tertiary" />
          <MagicBadge content="OK" color="success" icon="check-circle" aria-label="Success" />
          <MagicBadge content="!" color="warning" icon="alert" aria-label="Warning" />
          <MagicBadge content="99+" color="error" icon="bell" aria-label="Error" />
          <MagicBadge content="0" color="neutral" icon="inbox" aria-label="Neutral" />
        </div>
      </div>
    `,
  }),
};

/**
 * Stateful notification inbox counter demonstrating live increment, reset, and visibility toggling.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicBadge },
    setup() {
      const count = ref(3);
      const hidden = ref(false);
      const increment = () => {
        count.value += 1;
      };
      const reset = () => {
        count.value = 0;
      };
      return { count, hidden, increment, reset };
    },
    template: `
      <div class="d-flex flex-column ga-4 align-start pa-2">
        <MagicBadge
          :content="count"
          :hidden="hidden"
          color="error"
          description="Unread notifications"
        >
          <v-btn variant="outlined" prepend-icon="mdi-bell">Inbox</v-btn>
        </MagicBadge>
        <div class="d-flex ga-2 align-center">
          <v-btn size="small" color="primary" @click="increment">+1 Notification</v-btn>
          <v-btn size="small" variant="tonal" @click="reset">Clear</v-btn>
          <v-btn size="small" variant="outlined" @click="hidden = !hidden">
            {{ hidden ? 'Show Badge' : 'Hide Badge' }}
          </v-btn>
        </div>
        <div class="text-caption">Current count: {{ count }} | Hidden: {{ hidden }}</div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Current count: 3/)).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole('button', { name: /\+1 Notification/i }),
    );
    await expect(canvas.getByText(/Current count: 4/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: /Clear/i }));
    await expect(canvas.getByText(/Current count: 0/)).toBeInTheDocument();
  },
};

/**
 * Showcases `disabled` (`aria-disabled="true"` with muted opacity) and `hidden` suppression states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicBadge },
    template: `
      <div class="d-flex flex-wrap ga-6 align-center pa-4">
        <MagicBadge content="12" icon="email" disabled aria-label="Disabled icon badge" />
        <MagicBadge content="4" label="Muted Alerts" color="error" disabled />
        <MagicBadge content="8" label="Hidden Indicator" color="primary" hidden />
        <MagicBadge icon="circle" label="Disabled Presence Dot" color="success" disabled />
      </div>
    `,
  }),
};

/**
 * Exercises overflow count formatting (`999+`), zero-value display, empty-string dot fallback,
 * and long anchor text labels with screen-reader `description`.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicBadge },
    template: `
      <div class="d-flex flex-wrap ga-8 align-center pa-4">
        <MagicBadge
          content="999+"
          color="error"
          icon="alert-octagon"
          description="999 or more critical incidents require attention"
        />
        <MagicBadge :content="0" color="neutral" label="Zero Queue Items" />
        <MagicBadge content="" color="warning" label="Empty String Dot" />
        <MagicBadge
          content="42"
          color="warning"
          :overlap="false"
          label="Long Localization Anchor Label For Incident Escalations"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates custom default `<slot>` composition wrapping buttons, avatars, and status chips.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicBadge },
    template: `
      <div class="d-flex flex-wrap ga-6 align-center pa-4">
        <MagicBadge content="5" color="error" description="5 unread pull requests">
          <v-btn variant="tonal" color="primary" prepend-icon="mdi-source-pull">
            Pull Requests
          </v-btn>
        </MagicBadge>
        <MagicBadge color="success" position="below after" description="Online">
          <v-avatar color="secondary" size="40">
            <span class="text-subtitle-2">AS</span>
          </v-avatar>
        </MagicBadge>
        <MagicBadge content="BETA" color="tertiary" :overlap="false">
          <v-chip variant="outlined" prepend-icon="mdi-flask-outline">
            AI Copilot
          </v-chip>
        </MagicBadge>
      </div>
    `,
  }),
};

/**
 * Verifies badge contrast and visibility across semantic colors under the Material 3 dark theme.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicBadge },
    template: `
      <div class="d-flex flex-wrap ga-6 align-center pa-4">
        <MagicBadge content="4" color="primary" icon="bell" aria-label="Primary notifications" />
        <MagicBadge content="12" color="secondary" label="Messages" />
        <MagicBadge color="success" icon="account-circle" size="lg" aria-label="Online status" />
        <MagicBadge content="99+" color="error" description="Critical alerts">
          <v-btn variant="outlined" color="error" prepend-icon="mdi-alert">Incidents</v-btn>
        </MagicBadge>
      </div>
    `,
  }),
};
