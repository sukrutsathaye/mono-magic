import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicAlert from './MagicAlert.vue';

/**
 * `MagicAlert` composes Vuetify 3's `v-alert` and the `MagicButton` atom to surface
 * contextual `info`, `success`, `warning`, and `error` feedback banners with optional
 * titles, custom MDI icons, dismissible close buttons, and inline actions.
 *
 * - **Variants**: `standard` (mapped to M3 `tonal`), `filled` (`flat`), and `outlined`.
 * - **Severities**: `info`, `success`, `warning`, `error` with `role="alert"` live-region semantics.
 * - **Composition**: Supports `#default` body markup and `#action` trailing controls.
 * - **References**:
 *   - [Material 3 Color Roles & Feedback](https://m3.material.io/styles/color/roles)
 *   - [Vuetify 3 Alerts (`v-alert`)](https://vuetifyjs.com/en/components/alerts/)
 */
const meta: Meta<typeof MagicAlert> = {
  title: 'Molecules/Alert',
  component: MagicAlert,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicAlert` delivers accessible status banners on top of Vuetify 3 `v-alert` and `MagicButton`, supporting semantic severities, three emphasis styles, density scaling, and dismiss/action callbacks.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Optional bold heading displayed above the alert message.',
      table: { category: 'Content' },
    },
    message: {
      control: 'text',
      description: 'Primary descriptive feedback copy rendered inside the alert.',
      table: { category: 'Content' },
    },
    icon: {
      control: 'text',
      description: 'Optional MDI icon name overriding the default severity glyph.',
      table: { category: 'Content' },
    },
    actionLabel: {
      control: 'text',
      description: 'Label for the trailing inline `MagicButton` action.',
      table: { category: 'Content' },
    },
    severity: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      description: 'Semantic status level controlling palette and default icon.',
      table: { category: 'Appearance' },
    },
    variant: {
      control: 'select',
      options: ['standard', 'filled', 'outlined'],
      description: 'Visual container style (`standard` tonal, `filled` solid, or `outlined`).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token mapped to Vuetify alert density.',
      table: { category: 'Appearance' },
    },
    hideIcon: {
      control: 'boolean',
      description: 'Suppresses the leading status icon when `true`.',
      table: { category: 'Appearance' },
    },
    dismissible: {
      control: 'boolean',
      description: 'Renders a trailing close icon button that emits `close`.',
      table: { category: 'Behavior' },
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
      description: 'Explicit `aria-label` override for assistive technologies.',
      table: { category: 'Accessibility' },
    },
    onClose: {
      action: 'close',
      description: 'Emitted when the dismiss button is activated.',
      table: { category: 'Events' },
    },
    onActionClick: {
      action: 'actionClick',
      description: 'Emitted when the inline `actionLabel` button is clicked.',
      table: { category: 'Events' },
    },
    default: {
      control: false,
      description: 'Optional body slot rendered alongside or in place of plain text details.',
      table: { category: 'Slots' },
    },
    action: {
      control: false,
      description: 'Custom trailing action slot replacing the default `MagicButton`.',
      table: { category: 'Slots' },
    },
  },
  args: {
    severity: 'info',
    variant: 'standard',
    size: 'md',
    title: 'Heads Up',
    message: 'Storybook visual baselines are up to date.',
    dismissible: true,
    hideIcon: false,
    actionLabel: 'Details',
    onClose: fn(),
    onActionClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground bound to Storybook Controls with inline action click verification.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Details' }));
    await expect(args.onActionClick).toHaveBeenCalled();
  },
};

/**
 * Side-by-side comparison of `standard` (tonal), `filled` (flat), and `outlined` alert variants.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicAlert },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicAlert variant="standard" severity="info" title="Standard Tonal" message="Subtle container tint for informational notices." />
        <MagicAlert variant="filled" severity="success" title="Filled High-Emphasis" message="High-contrast solid surface for key confirmations." />
        <MagicAlert variant="outlined" severity="warning" title="Outlined Bordered" message="Crisp border emphasis for non-intrusive warnings." />
      </div>
    `,
  }),
};

/**
 * Exercises all 4 `AlertSeverity` intents (`info`, `success`, `warning`, `error`) and `AtomicSize` densities.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicAlert },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicAlert severity="info" size="xs" message="Compact XS informational alert." />
        <MagicAlert severity="success" size="sm" message="Small SM deployment succeeded." />
        <MagicAlert severity="warning" size="md" title="Quota Threshold" message="Medium MD workspace storage is at 85%." />
        <MagicAlert severity="error" size="lg" title="Pipeline Blocked" message="Large LG critical error alert with action." action-label="Retry" />
      </div>
    `,
  }),
};

/**
 * Stateful Vue composition demonstrating live alert dismissal, restoration, and action counter updates.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicAlert, MagicButton },
    setup() {
      const visible = ref(true);
      const retries = ref(0);
      const handleRetry = () => {
        retries.value += 1;
      };
      const handleClose = () => {
        visible.value = false;
      };
      const restore = () => {
        visible.value = true;
      };
      return { visible, retries, handleRetry, handleClose, restore };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start">
        <MagicAlert
          v-if="visible"
          severity="warning"
          variant="standard"
          title="Transient Sync Delay"
          :message="'Background index refresh queued. Manual retries: ' + retries"
          action-label="Retry Sync"
          dismissible
          @action-click="handleRetry"
          @close="handleClose"
        />
        <MagicButton
          v-else
          label="Restore Dismissed Alert"
          variant="outlined"
          size="sm"
          leading-icon="restore"
          @click="restore"
        />
      </div>
    `,
  }),
};

/**
 * Showcases non-dismissible locked system notices and icon-suppressed (`hideIcon`) states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicAlert },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicAlert
          severity="info"
          icon="sync"
          title="Database Migration in Progress"
          message="Write operations are temporarily read-only until schema migration completes."
          :dismissible="false"
        />
        <MagicAlert
          severity="info"
          hide-icon
          message="Minimal iconless banner locked without dismiss or action controls."
          :dismissible="false"
        />
      </div>
    `,
  }),
};

/**
 * Exercises high-severity error states, custom icon overrides, and long wrapping localization copy.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicAlert },
    template: `
      <div class="d-flex flex-column ga-3" style="max-width: 460px;">
        <MagicAlert
          severity="error"
          variant="filled"
          title="Build Failed"
          message="Contract verification detected a breaking field removal in proto-contracts. Inspect CI logs before merging."
          action-label="Inspect Logs"
        />
        <MagicAlert
          severity="warning"
          variant="outlined"
          icon="shield-alert-outline"
          message="Long localization message without a title verifying clean multi-line wrapping alongside a trailing action button in narrow containers."
          action-label="Review"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates custom `#default` body content and `#action` slot composition.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicAlert, MagicButton },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicAlert severity="success" title="Release Published" message="All 6 UI libraries synced.">
          <template #action>
            <span class="text-caption font-weight-bold px-2 py-1 rounded bg-surface">v2.4.0</span>
          </template>
        </MagicAlert>
        <MagicAlert severity="info" title="Release Notes" message="Summary:">
          <div class="mt-1 text-body-2">
            Projected rich body content via the default slot with custom inline actions.
          </div>
          <template #action>
            <MagicButton label="Changelog" size="xs" variant="tonal" trailing-icon="arrow-right" />
          </template>
        </MagicAlert>
      </div>
    `,
  }),
};

/**
 * Verifies contrast and legibility across severities and variants under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicAlert },
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicAlert severity="info" variant="standard" title="Info Standard" message="Dark theme tonal info banner." dismissible />
        <MagicAlert severity="success" variant="outlined" title="Success Outlined" message="Dark theme outlined success banner." action-label="View" />
        <MagicAlert severity="warning" variant="standard" title="Warning Standard" message="Dark theme tonal warning banner." />
        <MagicAlert severity="error" variant="filled" title="Error Filled" message="Dark theme filled error banner." action-label="Rollback" />
      </div>
    `,
  }),
};
