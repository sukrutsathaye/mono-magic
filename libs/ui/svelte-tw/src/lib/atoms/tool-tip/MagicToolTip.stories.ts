import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicToolTip from './MagicToolTip.svelte';
import ToolTipStoryDemo from './ToolTipStoryDemo.svelte';

/**
 * `MagicToolTip` wraps Bits UI's `Tooltip.Provider`, `Tooltip.Root`, `Tooltip.Trigger`,
 * and portaled `Tooltip.Content` with Material 3 plain-tooltip elevation and Tailwind CSS v4 tokens.
 *
 * - **Positions**: `above`, `below`, `left`, `right`, plus logical `before` and `after` placements.
 * - **Timing & Touch**: Configurable `showDelay`, `hideDelay`, `touchGestures` (`auto` / `on` / `off`), and controlled `$bindable()` `open` state.
 * - **Trigger Composition**: Built-in `label` trigger button or custom Svelte 5 `Snippet` `children`.
 * - **References**:
 *   - [Material 3 Tooltips](https://m3.material.io/components/tooltips/overview)
 *   - [Bits UI Tooltip](https://bits-ui.com/docs/components/tooltip)
 */
const meta: Meta<typeof MagicToolTip> = {
  title: 'Atoms/ToolTip',
  component: MagicToolTip,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicToolTip` renders accessible `role="tooltip"` popups via Bits UI `Tooltip` with keyboard focus/hover activation, directional placement, configurable delays, and custom `Snippet` triggers.',
      },
    },
  },
  argTypes: {
    message: {
      control: 'text',
      description: 'Tooltip text displayed inside the portaled `role="tooltip"` bubble.',
      table: { category: 'Content' },
    },
    label: {
      control: 'text',
      description: 'Fallback trigger button text when no `children` `Snippet` is provided.',
      table: { category: 'Content' },
    },
    position: {
      control: 'select',
      options: ['above', 'below', 'left', 'right', 'before', 'after'],
      description: 'Preferred directional side relative to the trigger element.',
      table: { category: 'Layout' },
    },
    showDelay: {
      control: 'number',
      description: 'Hover delay in milliseconds before opening the tooltip (`delayDuration`).',
      table: { category: 'Behavior' },
    },
    hideDelay: {
      control: 'number',
      description: 'Dismissal delay metadata in milliseconds (`data-hide-delay`).',
      table: { category: 'Behavior' },
    },
    touchGestures: {
      control: 'select',
      options: ['auto', 'on', 'off'],
      description: 'Touch press gesture handling policy (`data-touch-gestures`).',
      table: { category: 'Behavior' },
    },
    open: {
      control: 'boolean',
      description: 'Controlled or `$bindable()` visibility state of the tooltip.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Suppresses tooltip opening and styles the trigger as disabled.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the outer wrapper.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-tool-tip` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` applied to `Tooltip.Trigger`.',
      table: { category: 'Accessibility' },
    },
    onOpenChange: {
      action: 'onOpenChange',
      description: 'Invoked whenever the tooltip opens or closes.',
      table: { category: 'Events' },
    },
    children: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` rendered inside `Tooltip.Trigger`.',
      table: { category: 'Slots' },
    },
  },
  args: {
    message: 'Save changes to workspace',
    label: 'Hover me',
    position: 'above',
    showDelay: 0,
    hideDelay: 0,
    touchGestures: 'auto',
    open: false,
    disabled: false,
    onOpenChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls verifying hover/focus tooltip portal rendering and `onOpenChange` spy.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByTestId('magic-tool-tip-trigger');
    await expect(trigger).toBeEnabled();
    await userEvent.hover(trigger);
    await userEvent.tab();
    const tooltip = await within(document.body).findByTestId(
      'magic-tool-tip-content',
    );
    await expect(tooltip).toHaveTextContent('Save changes to workspace');
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
  },
};

/**
 * Side-by-side comparison of all 6 `ToolTipPosition` placements (`above`, `below`, `left`, `right`, `before`, `after`) and touch modes.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToolTip,
      layout: 'row',
      items: [
        { props: { testId: 'tip-above', label: 'Above', message: 'Placed above trigger', position: 'above' } },
        { props: { testId: 'tip-below', label: 'Below', message: 'Placed below trigger', position: 'below' } },
        { props: { testId: 'tip-left', label: 'Left', message: 'Placed left of trigger', position: 'left' } },
        { props: { testId: 'tip-right', label: 'Right', message: 'Placed right of trigger', position: 'right' } },
        { props: { testId: 'tip-before', label: 'Before', message: 'Logical inline-start', position: 'before' } },
        { props: { testId: 'tip-after', label: 'After', message: 'Logical inline-end', position: 'after' } },
        { props: { testId: 'tip-touch-on', label: 'Touch On', message: 'Long-press enabled', touchGestures: 'on' } },
      ],
    },
  }),
};

/**
 * Showcases compact-to-expanded trigger sizes (`xs`..`xl`) and semantic color pill triggers via Svelte 5 `Snippet` composition.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToolTip,
      layout: 'row',
      items: [
        {
          props: {
            testId: 'tip-xs',
            ariaLabel: 'XS trigger',
            message: 'XS compact trigger',
            children: createRawSnippet(() => ({
              render: () => '<span class="px-1.5 py-0.5 text-xs">XS</span>',
            })),
          },
        },
        {
          props: {
            testId: 'tip-md',
            label: 'MD Trigger',
            message: 'Default medium trigger',
          },
        },
        {
          props: {
            testId: 'tip-xl',
            ariaLabel: 'XL trigger',
            message: 'XL spacious trigger',
            children: createRawSnippet(() => ({
              render: () => '<span class="px-4 py-2 text-base font-semibold">XL Trigger</span>',
            })),
          },
        },
        {
          props: {
            testId: 'tip-primary',
            ariaLabel: 'Primary hint',
            message: 'Primary shortcut ⌘K',
            children: createRawSnippet(() => ({
              render: () => '<span class="rounded bg-magic-primary px-2.5 py-1 text-xs font-semibold text-white">Primary</span>',
            })),
          },
        },
        {
          props: {
            testId: 'tip-success',
            ariaLabel: 'Healthy status',
            message: 'All checks green',
            children: createRawSnippet(() => ({
              render: () => '<span class="rounded bg-magic-success px-2.5 py-1 text-xs font-semibold text-white">Success</span>',
            })),
          },
        },
        {
          props: {
            testId: 'tip-warning',
            ariaLabel: 'Warning status',
            message: 'Rate limit at 85%',
            children: createRawSnippet(() => ({
              render: () => '<span class="rounded bg-magic-warning px-2.5 py-1 text-xs font-semibold text-white">Warning</span>',
            })),
          },
        },
        {
          props: {
            testId: 'tip-error',
            ariaLabel: 'Error status',
            message: '2 failing checks',
            children: createRawSnippet(() => ({
              render: () => '<span class="rounded bg-magic-error px-2.5 py-1 text-xs font-semibold text-white">Error</span>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 controlled open/close and live directional position switcher demo.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: ToolTipStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Show Tooltip' }));
    await expect(canvas.getByTestId('tooltip-demo-status')).toHaveTextContent(
      'Open: true | Position: above',
    );
    await userEvent.click(canvas.getByRole('button', { name: 'right' }));
    await expect(canvas.getByTestId('tooltip-demo-status')).toHaveTextContent(
      'Open: true | Position: right',
    );
  },
};

/**
 * Showcases `disabled` triggers (`open` forced `false`), delayed hover (`showDelay` / `hideDelay`), and touch-disabled modes.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToolTip,
      layout: 'row',
      items: [
        {
          props: {
            testId: 'tip-dis',
            label: 'Disabled Trigger',
            message: 'Suppressed when disabled',
            disabled: true,
          },
        },
        {
          props: {
            testId: 'tip-dis-open',
            label: 'Disabled Overrides Open',
            message: 'Stays closed even with open=true',
            open: true,
            disabled: true,
          },
        },
        {
          props: {
            testId: 'tip-delayed',
            label: 'Delayed (500ms)',
            message: 'Appears after 500ms hover',
            showDelay: 500,
            hideDelay: 200,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises multi-sentence wrapping inside `max-w-xs`, keyboard shortcut hints, and touch-off resilience.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToolTip,
      layout: 'row',
      items: [
        {
          label: 'Long Multi-Clause Message',
          props: {
            testId: 'tip-edge-long',
            label: 'Retention Policy Info',
            position: 'below',
            message:
              'Immutable audit logs are retained for 365 days across multi-region object storage before cold archival.',
          },
        },
        {
          label: 'Touch Gestures Off',
          props: {
            testId: 'tip-edge-notouch',
            label: 'Desktop Shortcut (⌘⇧P)',
            touchGestures: 'off',
            message: 'Open command palette (⌘⇧P)',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises custom Svelte 5 `Snippet` triggers wrapping icon glyphs, keyboard badges, and help indicators.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToolTip,
      layout: 'row',
      items: [
        {
          props: {
            testId: 'tip-comp-help',
            ariaLabel: 'Billing help',
            message: 'Seats are prorated daily across billing cycles.',
            position: 'above',
            children: createRawSnippet(() => ({
              render: () => '<span class="inline-flex items-center gap-1 text-xs font-semibold">ⓘ Proration Help</span>',
            })),
          },
        },
        {
          props: {
            testId: 'tip-comp-kbd',
            ariaLabel: 'Quick search shortcut',
            message: 'Jump to symbol or file',
            position: 'below',
            children: createRawSnippet(() => ({
              render: () => '<span class="inline-flex items-center gap-1.5 font-mono text-xs">Search <kbd class="rounded bg-slate-100 px-1.5 py-0.5">⌘K</kbd></span>',
            })),
          },
        },
        {
          props: {
            testId: 'tip-comp-lock',
            ariaLabel: 'Protected branch',
            message: 'Direct pushes to main are blocked; open a PR against dev.',
            position: 'right',
            children: createRawSnippet(() => ({
              render: () => '<span class="inline-flex items-center gap-1 text-xs font-medium">🔒 Protected Branch</span>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies trigger surface contrast and tooltip legibility under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicToolTip,
      layout: 'row',
      items: [
        { props: { testId: 'dark-tip-above', label: 'Save Draft', message: 'Save draft (⌘S)', position: 'above' } },
        { props: { testId: 'dark-tip-below', label: 'Deploy Preview', message: 'Build preview environment', position: 'below' } },
        { props: { testId: 'dark-tip-dis', label: 'Locked Action', message: 'Insufficient permissions', disabled: true } },
      ],
    },
  }),
};
