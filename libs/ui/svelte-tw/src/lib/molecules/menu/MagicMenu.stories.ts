import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicMenu from './MagicMenu.svelte';

const ITEMS = [
  { id: 'view', label: 'View Details', icon: '👁️' },
  { id: 'duplicate', label: 'Duplicate', icon: '📄' },
  { id: 'archive', label: 'Archive', icon: '📦', disabled: true },
];

/**
 * `MagicMenu` composes `MagicButton` (or a custom `triggerSlot` `Snippet`) with an
 * accessible `role="menu"` floating surface styled with Material 3 Tailwind CSS v4 tokens,
 * directional `xPosition` / `yPosition` anchoring, optional modal backdrop, and `Escape` dismissal.
 *
 * - **Composed Atoms**: `MagicButton` (`outlined` default or `icon` trigger kinds).
 * - **Positioning**: `xPosition` (`before` | `after`), `yPosition` (`above` | `below`), `overlapTrigger`.
 * - **References**:
 *   - [Material 3 Menus](https://m3.material.io/components/menus/overview)
 *   - [Svelte 5 Snippets](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicMenu> = {
  title: 'Molecules/Menu',
  component: MagicMenu,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicMenu` provides a contextual Material 3 dropdown menu composing `MagicButton` triggers, keyboard `Escape` handling, optional backdrop dismissal, link/button items, and custom Svelte 5 `triggerSlot` snippets.',
      },
    },
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered collection of `MenuItem` action or link descriptors.',
      table: { category: 'Content' },
    },
    triggerLabel: {
      control: 'text',
      description: 'Visible label rendered on the default button trigger.',
      table: { category: 'Content' },
    },
    triggerIcon: {
      control: 'text',
      description: 'Icon glyph rendered when `triggerType="icon"`.',
      table: { category: 'Content' },
    },
    triggerType: {
      control: 'select',
      options: ['button', 'icon'],
      description: 'Switches the default `MagicButton` trigger between labeled button and icon button.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent forwarded to the default `MagicButton` trigger.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token applied to the default `MagicButton` trigger.',
      table: { category: 'Appearance' },
    },
    xPosition: {
      control: 'select',
      options: ['before', 'after'],
      description: 'Horizontal alignment of the floating menu panel relative to the trigger.',
      table: { category: 'Layout' },
    },
    yPosition: {
      control: 'select',
      options: ['above', 'below'],
      description: 'Vertical placement of the floating menu panel relative to the trigger.',
      table: { category: 'Layout' },
    },
    overlapTrigger: {
      control: 'boolean',
      description: 'Removes vertical offset margin so the panel sits flush against the trigger.',
      table: { category: 'Layout' },
    },
    hasBackdrop: {
      control: 'boolean',
      description: 'Renders a click-away backdrop overlay while the menu is open.',
      table: { category: 'Behavior' },
    },
    open: {
      control: 'boolean',
      description: 'Controlled/bindable open state of the floating menu panel.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Prevents opening the menu and disables the trigger button.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` applied to the root menu container.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for trigger, panel, backdrop, and items.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label applied to `role="menu"` and icon triggers.',
      table: { category: 'Accessibility' },
    },
    onitemclick: {
      action: 'onitemclick',
      description: 'Fired with `(item, index)` when an enabled menu item is clicked.',
      table: { category: 'Events' },
    },
    onopenchange: {
      action: 'onopenchange',
      description: 'Fired with `(open, reason)` when the menu opens or closes.',
      table: { category: 'Events' },
    },
    triggerSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` overriding the built-in `MagicButton` trigger.',
      table: { category: 'Slots' },
    },
  },
  args: {
    items: ITEMS,
    triggerLabel: 'Options',
    triggerIcon: '⋮',
    triggerType: 'button',
    xPosition: 'after',
    yPosition: 'below',
    overlapTrigger: false,
    hasBackdrop: false,
    disabled: false,
    open: false,
    color: 'primary',
    size: 'md',
    onitemclick: fn(),
    onopenchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground wired to Storybook Controls verifying trigger toggle and item selection callbacks.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-menu-trigger'));
    await expect(args.onopenchange).toHaveBeenCalledWith(true, 'click');
    await userEvent.click(canvas.getByTestId('magic-menu-item-0'));
    await expect(args.onitemclick).toHaveBeenCalledTimes(1);
    await expect(args.onitemclick).toHaveBeenCalledWith(ITEMS[0], 0);
  },
};

/**
 * Compares labeled button triggers, compact icon triggers, flush overlap menus, and an expanded menu surface.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicMenu,
      layout: 'row',
      items: [
        {
          label: 'Button Trigger',
          props: { testId: 'menu-var-btn', items: ITEMS, triggerLabel: 'Actions', triggerType: 'button' },
        },
        {
          label: 'Icon Trigger',
          props: { testId: 'menu-var-icon', items: ITEMS, triggerType: 'icon', triggerIcon: '⋮', ariaLabel: 'More actions' },
        },
        {
          label: 'Open Menu Panel',
          props: {
            testId: 'menu-var-open',
            items: ITEMS,
            triggerLabel: 'Expanded',
            open: true,
            class: 'mb-40 mr-44',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) and semantic `ColorIntent` trigger palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicMenu,
      layout: 'row',
      items: [
        { props: { testId: 'menu-sz-xs', items: ITEMS, triggerLabel: 'XS', size: 'xs' } },
        { props: { testId: 'menu-sz-sm', items: ITEMS, triggerLabel: 'SM', size: 'sm' } },
        { props: { testId: 'menu-sz-md', items: ITEMS, triggerLabel: 'MD', size: 'md' } },
        { props: { testId: 'menu-sz-lg', items: ITEMS, triggerLabel: 'LG', size: 'lg' } },
        { props: { testId: 'menu-sz-xl', items: ITEMS, triggerLabel: 'XL', size: 'xl' } },
        { props: { testId: 'menu-col-sec', items: ITEMS, triggerLabel: 'Secondary', color: 'secondary' } },
        { props: { testId: 'menu-col-ter', items: ITEMS, triggerLabel: 'Tertiary', color: 'tertiary' } },
        { props: { testId: 'menu-col-suc', items: ITEMS, triggerLabel: 'Success', color: 'success' } },
        { props: { testId: 'menu-col-err', items: ITEMS, triggerLabel: 'Error', color: 'error' } },
      ],
    },
  }),
};

/**
 * Opens the contextual menu interactively and verifies ARIA roles and disabled menu-item enforcement.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-menu-interactive',
    triggerLabel: 'Manage Item',
    class: 'mb-40 mr-48',
    onitemclick: fn(),
    onopenchange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-menu-interactive-trigger'));
    await expect(canvas.getByRole('menu')).toBeVisible();
    await expect(canvas.getByTestId('magic-menu-interactive-item-2')).toBeDisabled();
    await expect(args.onopenchange).toHaveBeenCalledWith(true, 'click');
  },
};

/**
 * Showcases disabled menu triggers alongside an open panel containing disabled `MenuItem` entries.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicMenu,
      layout: 'row',
      items: [
        {
          label: 'Disabled Button Trigger',
          props: { testId: 'menu-dis-btn', items: ITEMS, triggerLabel: 'Locked', disabled: true },
        },
        {
          label: 'Disabled Icon Trigger',
          props: { testId: 'menu-dis-icon', items: ITEMS, triggerType: 'icon', disabled: true },
        },
        {
          label: 'Disabled Items Inside Menu',
          props: {
            testId: 'menu-dis-items',
            triggerLabel: 'Permissions',
            open: true,
            class: 'mb-40 mr-44',
            items: [
              { id: 'read', label: 'Read Access', icon: '✓' },
              { id: 'write', label: 'Write Access (Locked)', icon: '🔒', disabled: true },
              { id: 'delete', label: 'Delete Project', icon: '🗑️', disabled: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Exercises anchor link items, long localized labels, overlap triggers, and empty item arrays.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicMenu,
      layout: 'row',
      items: [
        {
          label: 'Long Labels & Link Items',
          props: {
            testId: 'menu-edge-links',
            triggerLabel: 'Navigation & Danger',
            color: 'error',
            open: true,
            overlapTrigger: true,
            class: 'mb-40 mr-64',
            items: [
              { id: 'docs', label: 'Open External Architecture Docs', icon: '↗', link: '#docs' },
              { id: 'disabled-link', label: 'Restricted Audit Log Link', icon: '🚫', link: '#audit', disabled: true },
              { id: 'purge', label: 'Revoke Production Credentials Immediately', icon: '⚠️' },
            ],
          },
        },
        {
          label: 'Empty Menu Items',
          props: {
            testId: 'menu-edge-empty',
            triggerLabel: 'Empty Menu',
            items: [],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom Svelte 5 `triggerSlot` snippets rendered inside accessible menu trigger buttons.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicMenu,
      layout: 'row',
      items: [
        {
          label: 'Custom Workspace Trigger Snippet',
          props: {
            testId: 'menu-slot-workspace',
            ariaLabel: 'Switch workspace',
            items: ITEMS,
            triggerSlot: createRawSnippet(() => ({
              render: () =>
                '<span class="inline-flex items-center gap-2 rounded-full border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"><span>✨</span><span>Mono-Magic Workspace ▾</span></span>',
            })),
          },
        },
        {
          label: 'Custom Avatar Badge Trigger',
          props: {
            testId: 'menu-slot-avatar',
            ariaLabel: 'Account menu',
            items: ITEMS,
            open: true,
            class: 'mb-40 mr-44',
            triggerSlot: createRawSnippet(() => ({
              render: () =>
                '<span class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-slate-800"><span class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold">AL</span><span>Ada Lovelace</span></span>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark-mode surface borders, hover contrast, and trigger elevation under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicMenu,
      layout: 'row',
      items: [
        { props: { testId: 'menu-dark-btn', items: ITEMS, triggerLabel: 'Primary Menu', color: 'primary' } },
        { props: { testId: 'menu-dark-icon', items: ITEMS, triggerType: 'icon', color: 'secondary' } },
        {
          props: {
            testId: 'menu-dark-open',
            items: ITEMS,
            triggerLabel: 'Open Dark Panel',
            color: 'tertiary',
            open: true,
            class: 'mb-40 mr-44',
          },
        },
      ],
    },
  }),
};
