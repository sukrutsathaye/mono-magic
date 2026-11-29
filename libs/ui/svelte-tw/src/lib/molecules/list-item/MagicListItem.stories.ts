import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicListItem from './MagicListItem.svelte';

const LIST_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#4f46e5"/><circle cx="32" cy="24" r="12" fill="#e0e7ff"/><path d="M14 56c2-11 11-18 18-18s16 7 18 18" fill="#e0e7ff"/></svg>',
)}`;

/**
 * `MagicListItem` renders a Material 3 single-, two-, or three-line row composing
 * `MagicAvatar` (leading portrait/initials) and `MagicBadge` (trailing counter),
 * polymorphically switching ARIA roles between `listitem` (static), `button` (`interactive`),
 * and `option` (`selectable` with `$bindable` `selected`), plus `leadingSlot` / `trailingSlot` snippets.
 *
 * - **Appearances**: `standard` (transparent), `outlined` (bordered card row), `filled` (tinted surface).
 * - **Colors**: `primary`, `secondary`, `tertiary`, `success`, `warning`, `error`, `neutral`.
 * - **Density**: Standard (`py-3`) and `dense` (`py-2`) with optional `divider` hairline.
 * - **References**:
 *   - [Material 3 Lists](https://m3.material.io/components/lists/overview)
 *   - [Svelte 5 `$bindable` Rune](https://svelte.dev/docs/svelte/$bindable)
 */
const meta: Meta<typeof MagicListItem> = {
  title: 'Molecules/ListItem',
  component: MagicListItem,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicListItem` composes `MagicAvatar` and `MagicBadge` inside keyboard-accessible list rows (`Enter`/`Space` activation) with 3 surface appearances, 7 semantic color intents, and custom leading/trailing `Snippet` slots.',
      },
    },
  },
  argTypes: {
    primaryText: {
      control: 'text',
      description: 'Primary headline text of the list row.',
      table: { category: 'Content' },
    },
    secondaryText: {
      control: 'text',
      description: 'Optional supporting subtitle rendered beneath `primaryText`.',
      table: { category: 'Content' },
    },
    overlineText: {
      control: 'text',
      description: 'Optional uppercase eyebrow metadata rendered above `primaryText`.',
      table: { category: 'Content' },
    },
    leadingIcon: {
      control: 'text',
      description: 'Leading glyph displayed when no `leadingSlot` or avatar is provided.',
      table: { category: 'Content' },
    },
    leadingAvatarText: {
      control: 'text',
      description: 'Initials forwarded to the composed leading `MagicAvatar`.',
      table: { category: 'Content' },
    },
    leadingAvatarSrc: {
      control: 'text',
      description: 'Image URL or inline `data:image/svg+xml` URI forwarded to `MagicAvatar`.',
      table: { category: 'Content' },
    },
    trailingIcon: {
      control: 'text',
      description: 'Trailing glyph (e.g. chevron `›`) rendered at the end of the row.',
      table: { category: 'Content' },
    },
    trailingText: {
      control: 'text',
      description: 'Trailing metadata caption (e.g. timestamp or shortcut).',
      table: { category: 'Content' },
    },
    trailingBadge: {
      control: 'text',
      description: 'Counter or status string rendered inside a trailing `MagicBadge`.',
      table: { category: 'Content' },
    },
    appearance: {
      control: 'select',
      options: ['standard', 'outlined', 'filled'],
      description: 'Row container surface style.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent applied to selected highlight, avatar, and badge.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token attribute.',
      table: { category: 'Appearance' },
    },
    interactive: {
      control: 'boolean',
      description: 'Makes the row focusable with `role="button"` hover and keyboard activation.',
      table: { category: 'Behavior' },
    },
    selectable: {
      control: 'boolean',
      description: 'Switches to `role="option"` and toggles `selected` on click or `Enter`/`Space`.',
      table: { category: 'Behavior' },
    },
    selected: {
      control: 'boolean',
      description: 'Controlled/bindable selection state (`bind:selected`) tinting the row background.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Blocks pointer/keyboard activation and applies `aria-disabled="true"`.',
      table: { category: 'State' },
    },
    dense: {
      control: 'boolean',
      description: 'Reduces vertical row padding and scales down the composed `MagicAvatar`.',
      table: { category: 'Layout' },
    },
    divider: {
      control: 'boolean',
      description: 'Renders a bottom hairline border separating stacked list items.',
      table: { category: 'Layout' },
    },
    id: {
      control: 'text',
      description: 'Optional root DOM element `id`.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for row, avatar, primary/secondary text, and slots.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override (defaults to `primaryText`).',
      table: { category: 'Accessibility' },
    },
    onclick: {
      action: 'onclick',
      description: 'Invoked when an enabled list item is clicked or activated via keyboard.',
      table: { category: 'Events' },
    },
    leadingSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the built-in leading avatar/icon.',
      table: { category: 'Slots' },
    },
    trailingSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing the built-in trailing text/badge/icon.',
      table: { category: 'Slots' },
    },
  },
  args: {
    primaryText: 'Svelte 5 Runes',
    secondaryText: 'Tailwind v4 + Bits UI',
    leadingAvatarText: 'S5',
    trailingBadge: 12,
    selectable: true,
    selected: false,
    interactive: false,
    disabled: false,
    dense: false,
    divider: false,
    color: 'primary',
    size: 'md',
    appearance: 'outlined',
    onclick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default selectable outlined list item verifying click activation and `aria-selected` toggling.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByTestId('magic-list-item');
    await userEvent.click(row);
    await expect(args.onclick).toHaveBeenCalledTimes(1);
    await expect(row).toHaveAttribute('aria-selected', 'true');
  },
};

/**
 * Compares `standard` (with bottom `divider`), `outlined`, and `filled` appearances.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicListItem,
      layout: 'column',
      items: [
        {
          label: 'Standard + Bottom Divider',
          props: {
            testId: 'li-standard',
            appearance: 'standard',
            divider: true,
            interactive: true,
            leadingIcon: '📁',
            primaryText: 'Design Token Contracts',
            secondaryText: 'libs/utils/ts-design-tokens',
            trailingIcon: '›',
          },
        },
        {
          label: 'Outlined Surface',
          props: {
            testId: 'li-outlined',
            appearance: 'outlined',
            selectable: true,
            leadingAvatarText: 'UI',
            primaryText: 'Svelte Tailwind UI',
            secondaryText: '42 verified stories',
            trailingBadge: 42,
          },
        },
        {
          label: 'Filled Surface (Selected)',
          props: {
            testId: 'li-filled',
            appearance: 'filled',
            selectable: true,
            selected: true,
            leadingAvatarSrc: LIST_AVATAR_SVG,
            primaryText: 'Ada Lovelace',
            secondaryText: 'Principal UI Architect',
            trailingText: 'Owner',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises `dense` vs comfortable vertical spacing and all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicListItem,
      layout: 'column',
      items: (
        ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'] as const
      ).map((color, idx) => ({
        props: {
          testId: `li-color-${color}`,
          appearance: 'outlined',
          color,
          dense: idx % 2 === 1,
          selectable: true,
          selected: true,
          leadingAvatarText: color.slice(0, 2).toUpperCase(),
          primaryText: `${color.charAt(0).toUpperCase()}${color.slice(1)} Intent (${idx % 2 === 1 ? 'Dense' : 'Standard'})`,
          secondaryText: `Semantic ${color} soft selection highlight and badge`,
          trailingBadge: idx + 1,
        },
      })),
    },
  }),
};

/**
 * Interactive selectable option verifying toggle from `aria-selected="false"` to `"true"` via `play`.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'li-interactive',
    appearance: 'outlined',
    color: 'secondary',
    selectable: true,
    selected: false,
    overlineText: 'CHANNEL',
    primaryText: 'Release Announcements',
    secondaryText: 'Click or press Space to subscribe',
    leadingIcon: '🔔',
    trailingIcon: '›',
    onclick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const item = canvas.getByTestId('li-interactive');
    await expect(item).toHaveAttribute('aria-selected', 'false');
    await userEvent.click(item);
    await expect(item).toHaveAttribute('aria-selected', 'true');
    await expect(item).toHaveAttribute('data-selected', 'true');
    await expect(args.onclick).toHaveBeenCalledTimes(1);
  },
};

/**
 * Showcases `disabled` non-interactive, selectable, and pre-selected list rows.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicListItem,
      layout: 'column',
      items: [
        {
          label: 'Disabled Outlined Option',
          props: {
            testId: 'li-disabled-outlined',
            appearance: 'outlined',
            selectable: true,
            disabled: true,
            leadingAvatarText: 'LK',
            primaryText: 'Enterprise Audit Stream',
            secondaryText: 'Upgrade plan to enable real-time export',
            trailingIcon: '🔒',
          },
        },
        {
          label: 'Disabled Pre-Selected Row',
          props: {
            testId: 'li-disabled-selected',
            appearance: 'filled',
            selectable: true,
            selected: true,
            disabled: true,
            leadingIcon: '✓',
            primaryText: 'Mandatory Security Policy',
            secondaryText: 'Enforced by organization administrator',
            trailingText: 'Locked',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises 3-line `overlineText` metadata, `trailingBadge=0`, minimal single-line items, and long copy truncation.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicListItem,
      layout: 'column',
      items: [
        {
          label: '3-Line Overline + Zero Badge + Error Intent',
          props: {
            testId: 'li-edge-overline',
            appearance: 'outlined',
            color: 'error',
            selectable: true,
            selected: true,
            overlineText: 'DEPRECATED API',
            primaryText: 'Legacy v1 REST Adapter',
            secondaryText: 'Scheduled for removal in Q4 — migrate to proto-contracts',
            trailingBadge: 0,
            trailingText: 'v1.0',
          },
        },
        {
          label: 'Long Single-Line Truncation Resilience',
          props: {
            testId: 'li-edge-truncate',
            appearance: 'outlined',
            leadingAvatarSrc: LIST_AVATAR_SVG,
            primaryText:
              'Extremely Long Cross-Workspace Dependency Graph Synchronization Report Filename That Truncates Cleanly',
            secondaryText:
              'Secondary description also truncates with an ellipsis without pushing trailing badges off-screen',
            trailingBadge: 99,
          },
        },
        {
          label: 'Minimal Primary-Text-Only Row',
          props: {
            testId: 'li-edge-minimal',
            appearance: 'standard',
            divider: true,
            primaryText: 'Minimal static list item',
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom Svelte 5 `leadingSlot` and `trailingSlot` `Snippet` composition.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicListItem,
      layout: 'column',
      items: [
        {
          label: 'Custom leadingSlot & trailingSlot Snippets',
          props: {
            testId: 'li-custom-slots',
            appearance: 'outlined',
            interactive: true,
            overlineText: 'PIPELINE',
            primaryText: 'Storybook Visual Regression',
            secondaryText: '184 snapshots verified in 4.2s',
            leadingSlot: createRawSnippet(() => ({
              render: () =>
                '<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-sm font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">✓</div>',
            })),
            trailingSlot: createRawSnippet(() => ({
              render: () =>
                '<span class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">Passed</span>',
            })),
          },
        },
        {
          label: 'Inline SVG Avatar + Badge + Chevron',
          props: {
            testId: 'li-avatar-composition',
            appearance: 'filled',
            interactive: true,
            leadingAvatarSrc: LIST_AVATAR_SVG,
            primaryText: 'Grace Hopper',
            secondaryText: 'Reviewed 3 pull requests',
            trailingBadge: 3,
            trailingIcon: '›',
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark-mode surface borders, `selected` soft tint contrast, and muted overline/secondary typography.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicListItem,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'li-dark-outlined',
            appearance: 'outlined',
            selectable: true,
            leadingAvatarSrc: LIST_AVATAR_SVG,
            primaryText: 'Svelte 5 Runes',
            secondaryText: 'Outlined dark surface',
            trailingBadge: 8,
          },
        },
        {
          props: {
            testId: 'li-dark-selected',
            appearance: 'filled',
            color: 'primary',
            selectable: true,
            selected: true,
            leadingIcon: '✨',
            overlineText: 'ACTIVE',
            primaryText: 'Dark Theme Selected Option',
            secondaryText: 'Soft primary selection tint over slate-900',
            trailingText: '⌘K',
          },
        },
        {
          props: {
            testId: 'li-dark-error',
            appearance: 'outlined',
            color: 'error',
            selectable: true,
            selected: true,
            leadingIcon: '⚠️',
            primaryText: 'Failed Snapshot Baseline',
            secondaryText: '1 diff requires review',
            trailingBadge: 1,
          },
        },
      ],
    },
  }),
};
