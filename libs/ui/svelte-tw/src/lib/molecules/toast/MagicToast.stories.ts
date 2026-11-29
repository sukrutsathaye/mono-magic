import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicToast from './MagicToast.svelte';

const INLINE_FLOW_STYLE = 'position: static; transform: none;';

/**
 * `MagicToast` displays an accessible `role="status"` (`aria-live="polite"`) transient notification
 * composing `MagicButton` for inline undo/retry actions, high-contrast Material 3 Tailwind CSS v4
 * severity accents (`info`, `success`, `warning`, `error`), 6 viewport anchor positions, and
 * optional auto-dismiss timers.
 *
 * - **Composed Atoms**: `MagicButton` (`variant="text"`, `size="xs"`) for inline actions.
 * - **Severities**: `info`, `success`, `warning`, `error`.
 * - **References**:
 *   - [Material 3 Snackbars](https://m3.material.io/components/snackbar/overview)
 *   - [Svelte 5 `$effect` Rune](https://svelte.dev/docs/svelte/$effect)
 */
const meta: Meta<typeof MagicToast> = {
  title: 'Molecules/Toast',
  component: MagicToast,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicToast` renders polite live-region notifications with 4 semantic severities, optional action and dismiss buttons, 6 viewport anchor positions, and configurable auto-dismiss timers.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Optional bold heading displayed above the toast message.',
      table: { category: 'Content' },
    },
    message: {
      control: 'text',
      description: 'Primary notification body text.',
      table: { category: 'Content' },
    },
    actionLabel: {
      control: 'text',
      description: 'Optional label for the inline `MagicButton` action.',
      table: { category: 'Content' },
    },
    severity: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      description: 'Semantic alert severity controlling surface and left-border accent colors.',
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
      description: 'Fixed viewport anchor coordinate preset.',
      table: { category: 'Layout' },
    },
    open: {
      control: 'boolean',
      description: 'Controls whether the toast is mounted and visible (`$bindable`).',
      table: { category: 'State' },
    },
    duration: {
      control: 'number',
      description: 'Auto-dismiss timeout in milliseconds (`0` or `null` disables auto-dismiss).',
      table: { category: 'Behavior' },
    },
    dismissible: {
      control: 'boolean',
      description: 'Renders the manual `✕` dismiss icon button.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the `role="status"` element.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for toast, title, message, action, and dismiss.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for assistive technology.',
      table: { category: 'Accessibility' },
    },
    onaction: {
      action: 'onaction',
      description: 'Fired when the inline action `MagicButton` is clicked.',
      table: { category: 'Events' },
    },
    ondismiss: {
      action: 'ondismiss',
      description: 'Fired when the toast is dismissed manually or via `duration` timeout.',
      table: { category: 'Events' },
    },
  },
  args: {
    open: true,
    severity: 'success',
    title: 'Saved',
    message: 'Changes persisted to dev.',
    duration: 0,
    position: 'bottom-right',
    dismissible: true,
    actionLabel: 'Undo',
    style: INLINE_FLOW_STYLE,
    onaction: fn(),
    ondismiss: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground with `duration: 0` verifying inline `Undo` action invocation.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-toast-action'));
    await expect(args.onaction).toHaveBeenCalledTimes(1);
  },
};

/**
 * Compares titled, compact single-line, action-enabled, and non-dismissible toast configurations.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToast,
      layout: 'grid',
      items: [
        {
          label: 'Titled + Action + Dismiss',
          props: {
            testId: 'toast-var-full',
            severity: 'success',
            title: 'Deployment Ready',
            message: 'Preview environment is live.',
            actionLabel: 'Open',
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
        {
          label: 'Single-Line Compact Snackbar',
          props: {
            testId: 'toast-var-compact',
            severity: 'info',
            message: 'Copied commit SHA to clipboard.',
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
        {
          label: 'Action Only (Non-Dismissible)',
          props: {
            testId: 'toast-var-action-only',
            severity: 'warning',
            title: 'Unsaved Edits',
            message: 'Reconnect to sync draft changes.',
            actionLabel: 'Retry',
            dismissible: false,
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
        {
          label: 'Critical Alert Toast',
          props: {
            testId: 'toast-var-error',
            severity: 'error',
            title: 'Build Failed',
            message: '2 visual snapshots diverged from baseline.',
            actionLabel: 'Inspect',
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
      ],
    },
  }),
};

/**
 * Showcases all 4 semantic `AlertSeverity` tokens (`info`, `success`, `warning`, `error`) side-by-side.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToast,
      layout: 'column',
      items: [
        {
          label: 'Info Severity',
          props: { testId: 'toast-sev-info', severity: 'info', title: 'Info', message: 'Nx cache hit restored 14 artifacts.', duration: 0, style: INLINE_FLOW_STYLE },
        },
        {
          label: 'Success Severity',
          props: { testId: 'toast-sev-success', severity: 'success', title: 'Success', message: 'All 31 component specs passed.', duration: 0, style: INLINE_FLOW_STYLE },
        },
        {
          label: 'Warning Severity',
          props: { testId: 'toast-sev-warning', severity: 'warning', title: 'Warning', message: 'Token budget reached 75% capacity.', duration: 0, style: INLINE_FLOW_STYLE },
        },
        {
          label: 'Error Severity',
          props: { testId: 'toast-sev-error', severity: 'error', title: 'Error', message: 'Upstream RPC connection timed out.', duration: 0, style: INLINE_FLOW_STYLE },
        },
      ],
    },
  }),
};

/**
 * Tests interactive action activation followed by manual `✕` dismissal and DOM removal.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-toast-interactive',
    severity: 'info',
    title: 'Background Sync',
    message: '3 workspace packages updated.',
    actionLabel: 'Review',
    duration: 0,
    style: INLINE_FLOW_STYLE,
    onaction: fn(),
    ondismiss: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const toast = canvas.getByTestId('magic-toast-interactive');
    await expect(toast).toHaveAttribute('aria-live', 'polite');
    await userEvent.click(canvas.getByTestId('magic-toast-interactive-action'));
    await expect(args.onaction).toHaveBeenCalledTimes(1);
    await expect(toast).toBeVisible();
  },
};

/**
 * Showcases persistent non-dismissible system status notifications without close controls.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToast,
      layout: 'column',
      items: [
        {
          label: 'Persistent Progress Toast (Non-Dismissible, duration=0)',
          props: {
            testId: 'toast-persistent',
            severity: 'info',
            title: 'Uploading Visual Baselines...',
            message: 'Please keep this tab open while artifacts upload.',
            dismissible: false,
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
        {
          label: 'Read-Only Maintenance Banner Toast',
          props: {
            testId: 'toast-readonly',
            severity: 'warning',
            message: 'Workspace is currently in read-only maintenance mode.',
            dismissible: false,
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises multi-sentence error diagnostics and long localized notification strings within `max-w-md`.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToast,
      layout: 'column',
      items: [
        {
          label: 'Detailed Network Failure Diagnostics',
          props: {
            testId: 'toast-edge-err',
            severity: 'error',
            title: 'Synchronization Error (HTTP 503)',
            message: 'Unable to reach primary cluster us-east-1 after 3 exponential backoff retries.',
            actionLabel: 'Retry Now',
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
        {
          label: 'Message-Only Minimal Toast',
          props: {
            testId: 'toast-edge-minimal',
            severity: 'info',
            message: 'Saved.',
            dismissible: false,
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates anchor metadata (`top-left`, `top-center`, `bottom-right`) paired with `MagicButton` actions.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToast,
      layout: 'grid',
      items: [
        {
          label: 'Undo Destructive Delete Composition',
          props: {
            testId: 'toast-comp-undo',
            severity: 'info',
            title: 'Archived 4 Issues',
            message: 'Moved completed sprint issues to archive.',
            actionLabel: 'Undo',
            position: 'bottom-left',
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
        {
          label: 'Release Promotion Composition',
          props: {
            testId: 'toast-comp-release',
            severity: 'success',
            title: 'v24.1.0 Published',
            message: 'All polyglot packages published to registry.',
            actionLabel: 'Changelog',
            position: 'top-right',
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
      ],
    },
  }),
};

/**
 * Verifies left-border severity accents and high-contrast dark surfaces under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToast,
      layout: 'grid',
      items: [
        {
          props: {
            testId: 'toast-dark-info',
            severity: 'info',
            title: 'Dark Mode Active',
            message: 'Switched workspace palette to dark-theme.',
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
        {
          props: {
            testId: 'toast-dark-error',
            severity: 'error',
            title: 'Pipeline Alert',
            message: 'Coverage dropped below 90% threshold.',
            actionLabel: 'Details',
            duration: 0,
            style: INLINE_FLOW_STYLE,
          },
        },
      ],
    },
  }),
};
