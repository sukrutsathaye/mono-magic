import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicAlert from './MagicAlert.svelte';

/**
 * `MagicAlert` surfaces contextual status feedback (`info`, `success`, `warning`, `error`)
 * using accessible `role="alert"` live regions, composing `MagicButton` for inline actions
 * alongside optional dismiss controls and a custom Svelte 5 `actionSlot` `Snippet`.
 *
 * - **Variants**: `standard` (tinted surface), `filled` (high-emphasis solid), `outlined` (transparent border).
 * - **Severities**: `info` (sky), `success` (emerald), `warning` (amber), `error` (rose).
 * - **Sizes**: `xs`, `sm`, `md`, `lg`, `xl` padding and typography scales.
 * - **References**:
 *   - [Material 3 Feedback & Banners](https://m3.material.io/components/snackbar/overview)
 *   - [Svelte 5 `$props` Rune](https://svelte.dev/docs/svelte/$props)
 */
const meta: Meta<typeof MagicAlert> = {
  title: 'Molecules/Alert',
  component: MagicAlert,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicAlert` delivers accessible `role="alert"` banners across 4 semantic severities and 3 Material 3 visual variants, composing `MagicButton` for inline recovery actions.',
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
      description: 'Primary status or diagnostic description rendered inside the alert body.',
      table: { category: 'Content' },
    },
    icon: {
      control: 'text',
      description: 'Custom glyph overriding the default severity-mapped icon.',
      table: { category: 'Content' },
    },
    actionLabel: {
      control: 'text',
      description: 'Label for the built-in trailing `MagicButton` action.',
      table: { category: 'Content' },
    },
    severity: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      description: 'Semantic alert severity controlling palette and default icon.',
      table: { category: 'Appearance' },
    },
    variant: {
      control: 'select',
      options: ['standard', 'filled', 'outlined'],
      description: 'Surface emphasis style (`standard` soft tint, `filled` solid, or `outlined`).',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Padding and font-size preset.',
      table: { category: 'Appearance' },
    },
    hideIcon: {
      control: 'boolean',
      description: 'Hides the leading severity/custom icon when `true`.',
      table: { category: 'Appearance' },
    },
    dismissible: {
      control: 'boolean',
      description: 'Renders a trailing dismiss (`✕`) button that triggers `ondismiss`.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional root DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for root, icon, title, message, action, and dismiss elements.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override for the `role="alert"` region.',
      table: { category: 'Accessibility' },
    },
    onaction: {
      action: 'onaction',
      description: 'Invoked when the built-in `actionLabel` button is clicked.',
      table: { category: 'Events' },
    },
    ondismiss: {
      action: 'ondismiss',
      description: 'Invoked when the trailing dismiss (`✕`) button is clicked.',
      table: { category: 'Events' },
    },
    actionSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the default trailing `MagicButton`.',
      table: { category: 'Slots' },
    },
  },
  args: {
    severity: 'info',
    variant: 'standard',
    size: 'md',
    title: 'Heads up',
    message: 'Your workspace is synchronized with origin/dev.',
    hideIcon: false,
    dismissible: true,
    actionLabel: 'Details',
    onaction: fn(),
    ondismiss: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls verifying trailing action button activation.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-alert-action'));
    await expect(args.onaction).toHaveBeenCalledTimes(1);
  },
};

/**
 * Side-by-side comparison of `standard`, `filled`, and `outlined` alert variants.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAlert,
      layout: 'column',
      items: [
        {
          label: 'Standard (Soft Tinted Surface)',
          props: {
            testId: 'alert-standard',
            variant: 'standard',
            severity: 'info',
            title: 'Standard Info',
            message: 'Subtle tinted container suited for inline page guidance.',
            actionLabel: 'Learn more',
          },
        },
        {
          label: 'Filled (High Emphasis)',
          props: {
            testId: 'alert-filled',
            variant: 'filled',
            severity: 'success',
            title: 'Build Passed',
            message: 'All 184 affected unit and visual snapshot checks succeeded.',
            dismissible: true,
          },
        },
        {
          label: 'Outlined (Low Surface Weight)',
          props: {
            testId: 'alert-outlined',
            variant: 'outlined',
            severity: 'warning',
            title: 'Quota Approaching Threshold',
            message: '82% of monthly CI artifact storage is currently utilized.',
            actionLabel: 'Upgrade',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 4 semantic `AlertSeverity` intents (`info`, `success`, `warning`, `error`) and `xs`..`xl` size tokens.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAlert,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'alert-xs-info',
            size: 'xs',
            severity: 'info',
            message: 'XS Info — Compact inline hint.',
          },
        },
        {
          props: {
            testId: 'alert-sm-success',
            size: 'sm',
            severity: 'success',
            title: 'SM Success',
            message: 'Changes saved to local draft.',
          },
        },
        {
          props: {
            testId: 'alert-md-warning',
            size: 'md',
            severity: 'warning',
            title: 'MD Warning',
            message: 'Deprecated token alias detected in theme override.',
          },
        },
        {
          props: {
            testId: 'alert-lg-error',
            size: 'lg',
            severity: 'error',
            title: 'LG Error',
            message: 'Unable to reach remote cache endpoint.',
          },
        },
        {
          props: {
            testId: 'alert-xl-filled',
            size: 'xl',
            variant: 'filled',
            severity: 'info',
            title: 'XL Announcement',
            message: 'Scheduled maintenance window begins at 02:00 UTC.',
          },
        },
      ],
    },
  }),
};

/**
 * Verifies interactive `actionLabel` recovery click and `dismissible` close button callbacks via `play`.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'alert-interactive',
    severity: 'warning',
    variant: 'outlined',
    title: 'Sync Interrupted',
    message: 'Network connection dropped while pushing build artifacts.',
    actionLabel: 'Retry Sync',
    dismissible: true,
    onaction: fn(),
    ondismiss: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('alert-interactive-action'));
    await expect(args.onaction).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByTestId('alert-interactive-dismiss'));
    await expect(args.ondismiss).toHaveBeenCalledTimes(1);
  },
};

/**
 * Showcases non-dismissible persistent banners, icon-less status strips, and in-progress indicator states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAlert,
      layout: 'column',
      items: [
        {
          label: 'Persistent Policy Banner (Non-Dismissible)',
          props: {
            testId: 'alert-persistent',
            severity: 'info',
            variant: 'standard',
            dismissible: false,
            title: 'Read-Only Maintenance Mode',
            message: 'Mutations are temporarily paused while database migrations complete.',
          },
        },
        {
          label: 'In-Progress Synchronization Status',
          props: {
            testId: 'alert-loading',
            severity: 'info',
            variant: 'outlined',
            icon: '⏳',
            dismissible: false,
            message: 'Indexing 42 polyglot workspace packages…',
          },
        },
        {
          label: 'Compact Icon-Hidden Notice',
          props: {
            testId: 'alert-no-icon',
            severity: 'warning',
            hideIcon: true,
            dismissible: false,
            message: 'Audit logging is enforced by organization policy.',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises high-priority `error` states, title-less single-line alerts, and long diagnostic message wrapping.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAlert,
      layout: 'column',
      items: [
        {
          label: 'Critical Filled Error',
          props: {
            testId: 'alert-critical',
            severity: 'error',
            variant: 'filled',
            title: 'Deployment Pipeline Failed',
            message: 'Contract verification exited with code 1 in libs/data-access/proto-contracts.',
            actionLabel: 'Inspect Logs',
            dismissible: true,
          },
        },
        {
          label: 'Title-Less Compact Error',
          props: {
            testId: 'alert-titleless',
            severity: 'error',
            variant: 'outlined',
            message: 'Invalid API token signature.',
          },
        },
        {
          label: 'Long Diagnostic Message Wrapping',
          props: {
            testId: 'alert-long-message',
            severity: 'warning',
            variant: 'standard',
            title: 'Schema Compatibility Notice',
            message:
              'Upstream protobuf package mono_magic.v1.telemetry introduced optional field trace_parent_id; regenerate downstream TypeScript and Python stubs before releasing.',
            dismissible: true,
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom leading `icon` glyphs and Svelte 5 `actionSlot` `Snippet` composition.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAlert,
      layout: 'column',
      items: [
        {
          label: 'Custom Leading Glyph',
          props: {
            testId: 'alert-custom-icon',
            severity: 'success',
            variant: 'standard',
            icon: '🚀',
            title: 'Canary Promoted',
            message: '100% of production traffic is now routed to release v2.4.0.',
          },
        },
        {
          label: 'Custom actionSlot Snippet',
          props: {
            testId: 'alert-custom-slot',
            severity: 'info',
            variant: 'standard',
            title: 'New Storybook Baselines Ready',
            message: 'Review updated visual snapshots before merging into dev.',
            actionSlot: createRawSnippet(() => ({
              render: () =>
                '<span class="inline-flex items-center gap-1.5 rounded-full bg-sky-200/80 px-2.5 py-1 text-xs font-semibold text-sky-950 dark:bg-sky-800 dark:text-sky-100">✓ 9 Verified</span>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies contrast and border legibility across `standard`, `filled`, and `outlined` severities in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicAlert,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'alert-dark-info',
            severity: 'info',
            variant: 'standard',
            title: 'Workspace Synced',
            message: 'Branch is up to date with origin/dev.',
            actionLabel: 'View',
          },
        },
        {
          props: {
            testId: 'alert-dark-success',
            severity: 'success',
            variant: 'outlined',
            title: 'Coverage Gate Passed',
            message: 'Statement and branch coverage exceed 92%.',
          },
        },
        {
          props: {
            testId: 'alert-dark-error',
            severity: 'error',
            variant: 'filled',
            title: 'Build Blocked',
            message: 'Resolve lint violations before opening PR.',
            dismissible: true,
          },
        },
      ],
    },
  }),
};
