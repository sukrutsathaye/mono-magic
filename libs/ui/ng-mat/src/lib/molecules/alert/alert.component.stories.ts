import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicAlertComponent } from './alert.component';

const renderStatefulAlert: Story['render'] = (args) => {
  const visible = signal(true);

  return {
    props: {
      ...args,
      visible,
      handleDismiss() {
        visible.set(false);
        args.dismissed?.();
      },
      handleAction() {
        args.actionClicked?.();
      },
      handleRestore() {
        visible.set(true);
      },
    },
    template: `
      @if (visible()) {
        <magic-alert
          [severity]="severity"
          [variant]="variant"
          [title]="title"
          [message]="message"
          [icon]="icon"
          [hideIcon]="hideIcon"
          [dismissible]="dismissible"
          [actionLabel]="actionLabel"
          [size]="size"
          [id]="id"
          [testId]="testId"
          [ariaLabel]="ariaLabel"
          (dismissed)="handleDismiss()"
          (actionClicked)="handleAction()"
        />
      } @else {
        <magic-button
          label="Show Alert"
          variant="tonal"
          size="sm"
          (clicked)="handleRestore()"
        />
      }
    `,
  };
};

/**
 * `MagicAlertComponent` renders Material 3 status banners across `info`,
 * `success`, `warning`, and `error` severities and `standard`, `filled`, and
 * `outlined` visual variants, with optional title, custom icon, inline action,
 * and dismissal controls.
 *
 * - **References**:
 *   - [Material 3 Color Roles](https://m3.material.io/styles/color/roles)
 */
const meta: Meta<MagicAlertComponent> = {
  title: 'Molecules/Alert',
  component: MagicAlertComponent,
  decorators: [
    moduleMetadata({
      imports: [MagicButtonComponent],
    }),
  ],
  args: {
    severity: 'info',
    variant: 'standard',
    title: 'System update available',
    message: 'Version 2.4.0 includes updated Material 3 typography tokens.',
    hideIcon: false,
    dismissible: false,
    size: 'md',
    dismissed: fn(),
    actionClicked: fn(),
  },
  argTypes: {
    severity: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      table: { category: 'Appearance' },
    },
    variant: {
      control: 'select',
      options: ['standard', 'filled', 'outlined'],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    title: { control: 'text', table: { category: 'Content' } },
    message: { control: 'text', table: { category: 'Content' } },
    icon: { control: 'text', table: { category: 'Content' } },
    hideIcon: { control: 'boolean', table: { category: 'Content' } },
    dismissible: { control: 'boolean', table: { category: 'Behavior' } },
    actionLabel: { control: 'text', table: { category: 'Actions' } },
    id: { control: 'text', table: { category: 'Accessibility' } },
    testId: { control: 'text', table: { category: 'Accessibility' } },
    ariaLabel: { control: 'text', table: { category: 'Accessibility' } },
    dismissed: { action: 'dismissed', table: { category: 'Events' } },
    actionClicked: { action: 'actionClicked', table: { category: 'Events' } },
  },
  render: renderStatefulAlert,
};

export default meta;
type Story = StoryObj<MagicAlertComponent>;

/**
 * Default standard info alert banner with title and message.
 *
 * Inputs: `severity="info"`, `variant="standard"`, `title`, `message`.
 */
export const Default: Story = {};

/**
 * Interactive alert with inline action, dismiss, and restore controls verified by play assertions.
 *
 * Inputs: `severity="warning"`, `actionLabel="Review"`, `dismissible=true`.
 */
export const WithActionsAndDismiss: Story = {
  args: {
    severity: 'warning',
    title: 'API quota nearing limit',
    message: 'You have consumed 85% of your monthly inference tokens.',
    actionLabel: 'Review',
    dismissible: true,
    testId: 'quota-alert',
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Review' }));
    await expect(args.actionClicked).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss alert' }));
    await expect(args.dismissed).toHaveBeenCalledTimes(1);
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Show Alert' }));
    await expect(canvas.getByRole('alert')).toBeInTheDocument();
  },
};

/**
 * Matrix comparing all four semantic severities across standard, filled, and outlined variants.
 *
 * Inputs: `severity="info" | "success" | "warning" | "error"`, `variant="standard" | "filled" | "outlined"`.
 */
export const SeveritiesAndVariants: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 12px; max-width: 640px;">
        <magic-alert severity="info" variant="standard" title="Info Standard" message="Informational notice using primary container tokens." />
        <magic-alert severity="success" variant="filled" title="Success Filled" message="Deployment succeeded cleanly with zero regressions." />
        <magic-alert severity="warning" variant="outlined" title="Warning Outlined" message="Scheduled maintenance begins in 15 minutes." />
        <magic-alert severity="error" variant="standard" title="Error Standard" message="Unable to reach upstream telemetry collector." actionLabel="Retry" />
      </div>
    `,
  }),
};

/**
 * Compact alert without an icon for dense inline banners.
 *
 * Inputs: `size="sm"`, `hideIcon=true`, `title=undefined`.
 */
export const CompactNoIcon: Story = {
  args: {
    size: 'sm',
    hideIcon: true,
    title: undefined,
    message: 'Filters applied to current view.',
  },
};

/**
 * Standard, filled, and outlined alert emphasis variants.
 */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 600px;">
        <magic-alert severity="success" variant="standard" title="Standard" message="Soft container surface." />
        <magic-alert severity="success" variant="filled" title="Filled" message="High-emphasis solid surface." />
        <magic-alert severity="success" variant="outlined" title="Outlined" message="Low-emphasis bordered container." />
      </div>
    `,
  }),
};

/**
 * Combined atomic sizes (`xs`..`xl`) across all four semantic severities.
 */
export const SizesAndColors: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 600px;">
        <magic-alert size="xs" severity="info" message="XS Info alert" />
        <magic-alert size="sm" severity="success" message="SM Success alert" />
        <magic-alert size="md" severity="warning" message="MD Warning alert" />
        <magic-alert size="lg" severity="error" message="LG Error alert" />
        <magic-alert size="xl" severity="info" variant="filled" message="XL Filled Info alert" />
      </div>
    `,
  }),
};

/**
 * Persistent non-dismissible and iconless compact banner states.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 600px;">
        <magic-alert severity="info" title="Syncing workspace..." message="Banner persists until background indexing finishes." [dismissible]="false" />
        <magic-alert severity="warning" [hideIcon]="true" message="Compact iconless read-only notice." [dismissible]="false" />
      </div>
    `,
  }),
};

/**
 * Critical error alert with long multi-line diagnostic text and retry action.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px;">
        <magic-alert severity="error" variant="filled" title="Critical Synchronization Failure" message="Unable to persist workspace state after 3 retries. Inspect network connectivity before closing this tab." actionLabel="Retry" [dismissible]="true" />
      </div>
    `,
  }),
};

/**
 * Alert composed with custom icon, action CTA, and dismiss control.
 */
export const CustomSlotsAndComposition: Story = {
  args: {
    severity: 'success',
    variant: 'outlined',
    icon: 'rocket_launch',
    title: 'Release Ready',
    message: 'All 31 components passed visual snapshot verification.',
    actionLabel: 'Deploy',
    dismissible: true,
  },
};

/**
 * Dark theme contrast verification using `dark-theme` palette.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  parameters: { backgrounds: { default: 'dark' } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 600px;">
        <magic-alert severity="info" title="Dark Info" message="Standard alert on dark surface." />
        <magic-alert severity="error" variant="filled" title="Dark Error" message="High-emphasis filled alert." />
        <magic-alert severity="success" variant="outlined" title="Dark Success" message="Outlined alert on dark surface." />
      </div>
    `,
  }),
};

