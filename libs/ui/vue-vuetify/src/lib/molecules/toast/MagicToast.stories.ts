import { ref, watch } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { AlertSeverity } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicToast from './MagicToast.vue';

/**
 * `MagicToast` wraps Vuetify 3's `v-snackbar` (`role="status"`) with semantic severity
 * colors (`info`, `success`, `warning`, `error`), 6 viewport anchor positions, and
 * `MagicButton` inline action + dismiss controls.
 *
 * - **Composed Atoms**: `MagicButton` (inline action button and icon-only dismiss button).
 * - **Vuetify Primitives**: `v-snackbar` (`location`, `timeout`, `color`, `#actions` slot).
 * - **Snapshot Determinism**: Passing `duration: null` maps to `:timeout="-1"` so Vuetify's auto-dismiss timer is disabled during visual regression snapshots.
 * - **References**:
 *   - [Material 3 Snackbars](https://m3.material.io/components/snackbar/overview)
 *   - [Vuetify 3 Snackbars (`v-snackbar`)](https://vuetifyjs.com/en/components/snackbars/)
 */
const meta: Meta<typeof MagicToast> = {
  title: 'Molecules/Toast',
  component: MagicToast,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicToast` adapts Vuetify 3 `v-snackbar` to `ToastMoleculeProps` with `v-model` / `v-model:open` visibility control, 4 semantic `AlertSeverity` tones, 6 screen corner/center anchors, and persistent `duration: null` support.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Optional bold heading rendered above the notification message.',
      table: { category: 'Content' },
    },
    message: {
      control: 'text',
      description: 'Primary notification body text (required).',
      table: { category: 'Content' },
    },
    actionLabel: {
      control: 'text',
      description: 'Optional label for an inline CTA button inside the snackbar.',
      table: { category: 'Content' },
    },
    severity: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      description: 'Semantic notification severity mapped to Vuetify surface colors.',
      table: { category: 'Appearance' },
    },
    position: {
      control: 'select',
      options: [
        'top-left',
        'top-center',
        'top-right',
        'bottom-left',
        'bottom-center',
        'bottom-right',
      ],
      description: 'Viewport corner or edge anchor location.',
      table: { category: 'Layout' },
    },
    open: {
      control: 'boolean',
      description: 'Controlled open visibility (`v-model:open`).',
      table: { category: 'State' },
    },
    modelValue: {
      control: 'boolean',
      description: 'Two-way `v-model` alias for `open`.',
      table: { category: 'State' },
    },
    duration: {
      control: { type: 'number' },
      description: 'Auto-dismiss timeout in ms, or `null` (`-1`) for persistent display.',
      table: { category: 'Behavior' },
    },
    dismissible: {
      control: 'boolean',
      description: 'Renders an accessible close icon button (`aria-label="Dismiss notification"`).',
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
      description: 'Explicit `aria-label` override for the `role="status"` snackbar.',
      table: { category: 'Accessibility' },
    },
    onClose: {
      action: 'close',
      description: 'Emitted when the toast closes.',
      table: { category: 'Events' },
    },
    onActionClick: {
      action: 'actionClick',
      description: 'Emitted when the inline action button is clicked.',
      table: { category: 'Events' },
    },
  },
  args: {
    severity: 'success',
    title: 'Saved',
    message: 'Changes persisted to workspace.',
    actionLabel: 'Undo',
    position: 'bottom-right',
    duration: null,
    dismissible: true,
    open: false,
    onClose: fn(),
    onActionClick: fn(),
  },
  render: (args) => ({
    components: { MagicToast, MagicButton },
    setup() {
      const open = ref(Boolean(args.open));
      watch(
        () => args.open,
        (next) => {
          if (next !== undefined) open.value = next;
        },
      );
      return { args, open };
    },
    template: `
      <div style="min-height: 140px;">
        <MagicButton label="Show Toast" @click="open = true" />
        <MagicToast v-bind="args" v-model:open="open" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive launcher playground opening a persistent (`duration: null`) toast and verifying portal text.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Show Toast' }));
    await expect(document.body.textContent).toContain('Changes persisted to workspace.');
  },
};

/**
 * Displays all 4 `AlertSeverity` variants (`info`, `success`, `warning`, `error`) persistently open
 * (`duration: null`) across 4 non-overlapping viewport corners so auto-dismiss timers never race snapshots.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicToast },
    template: `
      <div class="pa-4 text-caption text-medium-emphasis" style="min-height: 220px;">
        Persistent 4-corner severity matrix (duration: null)
        <MagicToast
          :open="true"
          :duration="null"
          severity="info"
          position="top-left"
          title="Info"
          message="Indexing 30 Vuetify components."
        />
        <MagicToast
          :open="true"
          :duration="null"
          severity="success"
          position="top-right"
          title="Build Passed"
          message="All specs succeeded."
          action-label="View"
        />
        <MagicToast
          :open="true"
          :duration="null"
          severity="warning"
          position="bottom-left"
          title="Quota Warning"
          message="85% cache storage used."
        />
        <MagicToast
          :open="true"
          :duration="null"
          severity="error"
          position="bottom-right"
          title="Sync Failed"
          message="Unable to reach remote origin."
          action-label="Retry"
        />
      </div>
    `,
  }),
};

/**
 * Showcases `top-center` and `bottom-center` placements with compact single-line vs titled notifications.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicToast },
    template: `
      <div class="pa-4 text-caption text-medium-emphasis" style="min-height: 200px;">
        Centered top & bottom toast anchors (duration: null)
        <MagicToast
          :open="true"
          :duration="null"
          severity="info"
          position="top-center"
          message="Compact single-line notification banner."
        />
        <MagicToast
          :open="true"
          :duration="null"
          severity="warning"
          position="bottom-center"
          title="Unsaved Edits"
          message="Commit your atomic checkpoint before switching branches."
          action-label="Commit"
        />
      </div>
    `,
  }),
};

/**
 * Stateful interactive notification launcher cycling severities and tracking inline `Undo` clicks.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicToast, MagicButton },
    setup() {
      const open = ref(true);
      const severity = ref<AlertSeverity>('success');
      const undoCount = ref(0);
      const trigger = (nextSeverity: AlertSeverity) => {
        severity.value = nextSeverity;
        open.value = true;
      };
      return { open, severity, undoCount, trigger };
    },
    template: `
      <div class="d-flex flex-column ga-3 align-start" style="min-height: 180px;">
        <div class="d-flex flex-wrap ga-2">
          <MagicButton label="Info" size="sm" variant="tonal" color="primary" @click="trigger('info')" />
          <MagicButton label="Success" size="sm" variant="tonal" color="success" @click="trigger('success')" />
          <MagicButton label="Warning" size="sm" variant="tonal" color="warning" @click="trigger('warning')" />
          <MagicButton label="Error" size="sm" variant="tonal" color="error" @click="trigger('error')" />
        </div>
        <span class="text-caption text-medium-emphasis">
          Active severity: <strong>{{ severity }}</strong> · Undo clicks: <strong>{{ undoCount }}</strong>
        </span>
        <MagicToast
          v-model:open="open"
          :duration="null"
          :severity="severity"
          title="Interactive Notification"
          :message="'Currently previewing ' + severity + ' toast state.'"
          action-label="Undo"
          @action-click="undoCount += 1"
        />
      </div>
    `,
  }),
};

/**
 * Demonstrates a non-dismissible (`dismissible: false`), persistent (`duration: null`) background sync toast.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicToast },
    template: `
      <div class="pa-4 text-caption text-medium-emphasis" style="min-height: 160px;">
        Locked background operation toast (dismissible: false, duration: null)
        <MagicToast
          :open="true"
          :duration="null"
          :dismissible="false"
          severity="info"
          position="bottom-right"
          title="Uploading Visual Baselines..."
          message="Please keep this tab open while snapshots sync."
        />
      </div>
    `,
  }),
};

/**
 * Exercises `error` severity with long diagnostic copy and an inline `Retry` recovery button.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicToast },
    template: `
      <div class="pa-4 text-caption text-medium-emphasis" style="min-height: 180px;">
        Long error message & recovery CTA (duration: null)
        <MagicToast
          :open="true"
          :duration="null"
          severity="error"
          position="bottom-right"
          title="Playwright Snapshot Mismatch"
          message="2 baseline diffs exceeded 0.01 threshold in Organisms/DataTable under chromium-linux."
          action-label="Retry"
        />
      </div>
    `,
  }),
};

/**
 * Composes `MagicToast` into a realistic archive-and-undo workflow with persistent preview state.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicToast, MagicButton },
    setup() {
      const archived = ref(true);
      const toastOpen = ref(true);
      const archiveItem = () => {
        archived.value = true;
        toastOpen.value = true;
      };
      const undoArchive = () => {
        archived.value = false;
        toastOpen.value = false;
      };
      return { archived, toastOpen, archiveItem, undoArchive };
    },
    template: `
      <div class="d-flex align-center justify-space-between pa-4 border rounded" style="min-height: 160px; max-width: 480px;">
        <div>
          <div class="text-subtitle-2 font-weight-bold">Release v2.4.0 Notes</div>
          <div class="text-caption text-medium-emphasis">
            Status: {{ archived ? 'Archived' : 'Active in workspace' }}
          </div>
        </div>
        <MagicButton
          label="Archive Note"
          size="sm"
          variant="outlined"
          color="secondary"
          :disabled="archived"
          @click="archiveItem"
        />
        <MagicToast
          v-model:open="toastOpen"
          :duration="null"
          severity="success"
          position="bottom-right"
          title="Note Archived"
          message="Release v2.4.0 moved to archive."
          action-label="Undo"
          @action-click="undoArchive"
        />
      </div>
    `,
  }),
};

/**
 * Verifies snackbar surface elevation and button legibility under the dark theme palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicToast },
    template: `
      <div class="pa-4 text-caption text-medium-emphasis" style="min-height: 200px;">
        Dark theme persistent toast showcase (duration: null)
        <MagicToast
          :open="true"
          :duration="null"
          severity="success"
          position="top-right"
          title="Deployed"
          message="Storybook portal live on GitHub Pages."
          action-label="Open"
        />
        <MagicToast
          :open="true"
          :duration="null"
          severity="error"
          position="bottom-right"
          title="Connection Lost"
          message="Reconnecting to telemetry stream..."
          action-label="Retry"
        />
      </div>
    `,
  }),
};
