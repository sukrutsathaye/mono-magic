import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicDialog from './MagicDialog.svelte';

/**
 * `MagicDialog` renders an accessible modal overlay (`role="dialog"`, `aria-modal="true"`)
 * with backdrop click and `Escape` key dismissal, optional scrollable body constraints,
 * `MagicButton` footer actions, `$bindable` `open` state, and three Svelte 5 `Snippet`
 * slots (`headerSlot`, `children`, `footerSlot`).
 *
 * - **Sizes**: `sm` (`max-w-sm`), `md` (`max-w-lg`), `lg` (`max-w-2xl`), `fullscreen`.
 * - **Dismissal**: Controlled via `dismissible`, `closeOnBackdropClick`, `closeOnEscape`, and `showCloseButton`.
 * - **References**:
 *   - [Material 3 Dialogs](https://m3.material.io/components/dialogs/overview)
 *   - [Svelte 5 `<svelte:window>` & Snippets](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicDialog> = {
  title: 'Molecules/Dialog',
  component: MagicDialog,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicDialog` provides Material 3 modal dialogs (`role="dialog"`, `aria-modal="true"`) with configurable size presets, keyboard/backdrop dismissal guards, composed `MagicButton` actions, and custom header/body/footer snippets.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Modal heading rendered inside the dialog header.',
      table: { category: 'Content' },
    },
    subtitle: {
      control: 'text',
      description: 'Optional supporting subtitle displayed beneath `title`.',
      table: { category: 'Content' },
    },
    content: {
      control: 'text',
      description: 'Default body copy rendered when no `children` snippet is provided.',
      table: { category: 'Content' },
    },
    actions: {
      control: 'object',
      description: 'Array of `DialogActionItem` descriptors rendered via `MagicButton` in the footer.',
      table: { category: 'Content' },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'fullscreen'],
      description: 'Modal width preset (`sm`, `md`, `lg`, or viewport `fullscreen`).',
      table: { category: 'Appearance' },
    },
    showCloseButton: {
      control: 'boolean',
      description: 'Displays the top-right `✕` dismiss icon button when `dismissible` is `true`.',
      table: { category: 'Appearance' },
    },
    open: {
      control: 'boolean',
      description: 'Controls whether the modal backdrop and dialog surface are mounted (`bind:open`).',
      table: { category: 'State' },
    },
    dismissible: {
      control: 'boolean',
      description: 'Master flag enabling user-initiated dismissal via close button, backdrop, or Escape.',
      table: { category: 'Behavior' },
    },
    closeOnBackdropClick: {
      control: 'boolean',
      description: 'Closes the dialog when clicking the outer backdrop scrim.',
      table: { category: 'Behavior' },
    },
    closeOnEscape: {
      control: 'boolean',
      description: 'Closes the dialog when pressing the `Escape` key.',
      table: { category: 'Behavior' },
    },
    scrollable: {
      control: 'boolean',
      description: 'Constrains modal height (`max-h-[85vh]`) with internal body scrolling.',
      table: { category: 'Layout' },
    },
    alignActions: {
      control: 'select',
      options: ['start', 'end'],
      description: 'Horizontal alignment of footer action buttons.',
      table: { category: 'Layout' },
    },
    id: {
      control: 'text',
      description: 'Optional `role="dialog"` DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for backdrop, dialog, header, content, and actions.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override on the `role="dialog"` element.',
      table: { category: 'Accessibility' },
    },
    onopenchange: {
      action: 'onopenchange',
      description: 'Invoked with `false` when the dialog is dismissed by user interaction.',
      table: { category: 'Events' },
    },
    onactionclick: {
      action: 'onactionclick',
      description: 'Invoked with `(action, index)` when a footer action button is clicked.',
      table: { category: 'Events' },
    },
    headerSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the default `title` / `subtitle` block.',
      table: { category: 'Slots' },
    },
    children: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the default `content` body paragraph.',
      table: { category: 'Slots' },
    },
    footerSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the default `actions` button bar.',
      table: { category: 'Slots' },
    },
  },
  args: {
    open: true,
    title: 'Publish Release',
    subtitle: 'Confirm production rollout',
    content: 'This will publish the verified packages to the registry.',
    size: 'md',
    dismissible: true,
    closeOnBackdropClick: true,
    closeOnEscape: true,
    showCloseButton: true,
    scrollable: false,
    alignActions: 'end',
    actions: [
      { label: 'Cancel', variant: 'text', color: 'neutral' },
      { label: 'Publish', variant: 'filled', color: 'primary' },
    ],
    onopenchange: fn(),
    onactionclick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default medium modal dialog verifying primary footer action activation via `play`.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    await userEvent.click(canvas.getByTestId('magic-dialog-action-1'));
    await expect(args.onactionclick).toHaveBeenCalledTimes(1);
  },
};

/**
 * Compact `sm` confirmation variant with `start`-aligned actions paired with a dormant `open=false` specimen.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDialog,
      layout: 'column',
      items: [
        {
          label: 'Dormant Closed Specimen (open=false)',
          props: {
            testId: 'dialog-dormant',
            open: false,
            title: 'Unmounted Modal',
          },
        },
        {
          props: {
            testId: 'dialog-variant-sm',
            open: true,
            size: 'sm',
            alignActions: 'start',
            title: 'Discard Unsaved Edits?',
            subtitle: 'Compact sm dialog preset',
            content: 'Your local draft changes have not been committed to the branch yet.',
            actions: [
              { label: 'Discard', variant: 'filled', color: 'error' },
              { label: 'Keep Editing', variant: 'tonal', color: 'neutral' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Wide `lg` dialog preset showcasing semantic Material 3 action button `ColorIntent` palettes (`neutral`, `secondary`, `warning`, `primary`).
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDialog,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'dialog-lg-colors',
            open: true,
            size: 'lg',
            title: 'Multi-Stage Release Approval',
            subtitle: 'Large (max-w-2xl) modal container with semantic action intents',
            content:
              'Select an approval disposition for the 6 polyglot UI packages queued in this release wave.',
            actions: [
              { label: 'Cancel', variant: 'text', color: 'neutral' },
              { label: 'Save Draft', variant: 'tonal', color: 'secondary' },
              { label: 'Hold Wave', variant: 'outlined', color: 'warning' },
              { label: 'Approve All', variant: 'filled', color: 'success' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Interactive scrollable dialog verifying `role="dialog"` accessibility attributes and secondary action activation.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'dialog-interactive',
    open: true,
    scrollable: true,
    title: 'Review Migration Plan',
    subtitle: 'Scrollable body with interactive action triggers',
    content:
      'Step 1: Validate protobuf schemas. Step 2: Sync TypeScript and Python contracts. Step 3: Update Storybook visual baselines.',
    actions: [
      { id: 'draft', label: 'Save Checkpoint', variant: 'tonal', color: 'secondary' },
      { id: 'execute', label: 'Execute Plan', variant: 'filled', color: 'primary' },
    ],
    onactionclick: fn(),
    onopenchange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('dialog-interactive-close')).toBeEnabled();
    await userEvent.click(canvas.getByTestId('dialog-interactive-action-0'));
    await expect(args.onactionclick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'draft', label: 'Save Checkpoint' }),
      0,
    );
  },
};

/**
 * Non-dismissible (`dismissible=false`) blocking modal with locked footer actions during an active migration.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDialog,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'dialog-locked',
            open: true,
            size: 'sm',
            dismissible: false,
            closeOnBackdropClick: false,
            closeOnEscape: false,
            title: 'Applying Schema Migration…',
            subtitle: 'Do not close this window',
            content: 'Synchronizing distributed workspace locks across 3 regions.',
            actions: [
              { label: 'Cancel', variant: 'text', color: 'neutral', disabled: true },
              { label: 'Migrating…', variant: 'filled', color: 'primary', disabled: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises unmounted `open=false` safety alongside a header-close-hidden destructive confirmation dialog.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDialog,
      layout: 'column',
      items: [
        {
          label: 'Closed State (open=false mounts zero overlay elements)',
          props: {
            testId: 'dialog-edge-closed',
            open: false,
            title: 'Hidden Dialog',
          },
        },
        {
          props: {
            testId: 'dialog-edge-destructive',
            open: true,
            size: 'md',
            showCloseButton: false,
            title: 'Permanently Delete Production Environment?',
            subtitle: 'Irreversible destructive operation',
            content:
              'Deleting prod-eu-west-1 immediately terminates active compute nodes, revokes service credentials, and purges ephemeral snapshot caches.',
            actions: [
              { label: 'Abort', variant: 'outlined', color: 'neutral' },
              { label: 'Delete Environment', variant: 'filled', color: 'error', icon: '⚠' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom Svelte 5 `headerSlot`, `children`, and `footerSlot` `Snippet` composition.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDialog,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'dialog-custom-slots',
            open: true,
            size: 'md',
            headerSlot: createRawSnippet(() => ({
              render: () =>
                '<div class="flex items-center gap-2.5"><span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm dark:bg-indigo-900/60">🚀</span><div><h2 class="text-base font-bold">Custom Header Snippet</h2><p class="text-xs text-slate-500 dark:text-slate-400">Release v2.4.0 Checklist</p></div></div>',
            })),
            children: createRawSnippet(() => ({
              render: () =>
                '<div class="space-y-2 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-800/70"><div class="flex items-center justify-between"><span>Unit test coverage</span><strong class="text-emerald-600 dark:text-emerald-400">94.2%</strong></div><div class="flex items-center justify-between"><span>Visual baselines</span><strong class="text-emerald-600 dark:text-emerald-400">Synced</strong></div></div>',
            })),
            footerSlot: createRawSnippet(() => ({
              render: () =>
                '<div class="flex w-full items-center justify-between text-xs"><span class="text-slate-500 dark:text-slate-400">Signed by CI Bot</span><span class="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white">Confirm Rollout</span></div>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark-mode modal surface elevation (`dark:bg-slate-900`), header/footer dividers, and action button contrast.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicDialog,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'dialog-dark',
            open: true,
            size: 'md',
            title: 'Rotate Signing Keys',
            subtitle: 'Zero-downtime key rollover',
            content:
              'Existing tokens remain valid for a 15-minute grace window after rotating the primary signing secret.',
            actions: [
              { label: 'Cancel', variant: 'text', color: 'neutral' },
              { label: 'Rotate Keys', variant: 'filled', color: 'primary' },
            ],
          },
        },
      ],
    },
  }),
};
