import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import BadgeStoryDemo from './BadgeStoryDemo.svelte';
import MagicBadge from './MagicBadge.svelte';

/**
 * `MagicBadge` renders Material 3 status dots and numeric/text count indicators anchored
 * to icons, labels, or arbitrary Svelte 5 `Snippet` children using Tailwind CSS v4 tokens.
 *
 * - **Modes**: Compact dot indicator (`content` omitted/empty), numeric counters, and short status pills.
 * - **Positions**: All 8 anchor placements (`above after`, `above before`, `below after`, `below before`, `above`, `below`, `before`, `after`) with `overlap` toggle.
 * - **Sizes & Intents**: `xs`..`xl` across all 7 semantic `ColorIntent` palettes.
 * - **References**:
 *   - [Material 3 Badges](https://m3.material.io/components/badges/overview)
 *   - [Svelte 5 Snippets](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicBadge> = {
  title: 'Atoms/Badge',
  component: MagicBadge,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicBadge` attaches accessible `role="status"` notification counters or status dots to built-in `icon`/`label` pills or custom Svelte 5 `Snippet` hosts across 8 directional anchor positions.',
      },
    },
  },
  argTypes: {
    content: {
      control: 'text',
      description: 'Numeric or short text payload inside the badge; omit or pass empty string for a dot indicator.',
      table: { category: 'Content' },
    },
    label: {
      control: 'text',
      description: 'Fallback host pill text rendered when no `children` `Snippet` is provided.',
      table: { category: 'Content' },
    },
    icon: {
      control: 'text',
      description: 'Leading glyph rendered inside the fallback host pill.',
      table: { category: 'Content' },
    },
    description: {
      control: 'text',
      description: 'Screen-reader description announced via `aria-describedby` / `aria-label`.',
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
      description: 'Semantic Material 3 color intent applied to the badge indicator.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size preset for non-dot badges.',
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
      description: 'Directional corner or edge anchor placement relative to the host element.',
      table: { category: 'Layout' },
    },
    overlap: {
      control: 'boolean',
      description: 'Insets the badge over the host corner when `true`, or offsets outward when `false`.',
      table: { category: 'Layout' },
    },
    hidden: {
      control: 'boolean',
      description: 'Hides the badge indicator while keeping the host element mounted.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Dims the badge and disables pointer interaction on the wrapper.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM element `id` on the root wrapper.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix (`magic-badge` by default).',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Explicit `aria-label` override on the `role="status"` indicator.',
      table: { category: 'Accessibility' },
    },
    children: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` rendered as the anchored host element.',
      table: { category: 'Slots' },
    },
  },
  args: {
    content: 4,
    label: 'Notifications',
    icon: '🔔',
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
 * Interactive playground wired to Storybook Controls verifying accessible `role="status"` output.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const indicator = canvas.getByRole('status');
    await expect(indicator).toHaveTextContent('4');
    await expect(canvas.getByTestId('magic-badge')).toHaveTextContent(
      'Notifications',
    );
  },
};

/**
 * Side-by-side comparison of dot vs count badges, all 8 directional placements, and `overlap: false`.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBadge,
      layout: 'row',
      items: [
        { props: { testId: 'badge-dot', label: 'Online', color: 'success' } },
        { props: { testId: 'badge-above-after', content: 4, label: 'Above After', position: 'above after' } },
        { props: { testId: 'badge-above-before', content: 2, label: 'Above Before', position: 'above before' } },
        { props: { testId: 'badge-below-after', content: 7, label: 'Below After', position: 'below after' } },
        { props: { testId: 'badge-below-before', content: 9, label: 'Below Before', position: 'below before' } },
        { props: { testId: 'badge-above', content: 'NEW', label: 'Above', position: 'above', color: 'tertiary' } },
        { props: { testId: 'badge-below', content: 1, label: 'Below', position: 'below', color: 'secondary' } },
        { props: { testId: 'badge-non-overlap', content: '9+', label: 'Non-Overlap', overlap: false, color: 'error' } },
      ],
    },
  }),
};

/**
 * Exercises all 5 `AtomicSize` presets (`xs`..`xl`) alongside all 7 semantic `ColorIntent` palettes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBadge,
      layout: 'row',
      items: [
        { props: { testId: 'badge-xs', content: 3, label: 'XS', size: 'xs' } },
        { props: { testId: 'badge-sm', content: 3, label: 'SM', size: 'sm' } },
        { props: { testId: 'badge-md', content: 3, label: 'MD', size: 'md' } },
        { props: { testId: 'badge-lg', content: 3, label: 'LG', size: 'lg' } },
        { props: { testId: 'badge-xl', content: 3, label: 'XL', size: 'xl' } },
        { props: { testId: 'badge-primary', content: 5, label: 'Primary', color: 'primary' } },
        { props: { testId: 'badge-secondary', content: 5, label: 'Secondary', color: 'secondary' } },
        { props: { testId: 'badge-tertiary', content: 5, label: 'Tertiary', color: 'tertiary' } },
        { props: { testId: 'badge-success', content: '✓', label: 'Success', color: 'success' } },
        { props: { testId: 'badge-warning', content: '!', label: 'Warning', color: 'warning' } },
        { props: { testId: 'badge-error', content: 12, label: 'Error', color: 'error' } },
        { props: { testId: 'badge-neutral', content: 0, label: 'Neutral', color: 'neutral' } },
      ],
    },
  }),
};

/**
 * Stateful Svelte 5 notification counter verifying live increment, clear, and visibility toggling.
 */
export const InteractiveStates: Story = {
  render: () => ({
    Component: BadgeStoryDemo,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const incBtn = canvas.getByRole('button', { name: '+1 Notification' });
    await userEvent.click(incBtn);
    await expect(canvas.getByTestId('badge-demo-status')).toHaveTextContent(
      'Count: 4 | Hidden: false',
    );
    const toggleBtn = canvas.getByRole('button', { name: 'Hide Badge' });
    await userEvent.click(toggleBtn);
    await expect(canvas.getByTestId('badge-demo-status')).toHaveTextContent(
      'Count: 4 | Hidden: true',
    );
  },
};

/**
 * Showcases `disabled` host states, `hidden` suppressed indicators, and muted dot badges.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBadge,
      layout: 'row',
      items: [
        { props: { testId: 'badge-disabled-count', content: 8, icon: '✉', label: 'Disabled Mail', disabled: true } },
        { props: { testId: 'badge-disabled-dot', label: 'Offline', color: 'neutral', disabled: true } },
        { props: { testId: 'badge-hidden', content: 4, icon: '🔔', label: 'Hidden Badge', hidden: true } },
        { props: { testId: 'badge-sync', content: '…', icon: '↻', label: 'Syncing', color: 'tertiary' } },
      ],
    },
  }),
};

/**
 * Exercises `999+` overflow strings, standalone unanchored pills, zero counts, and screen-reader descriptions.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBadge,
      layout: 'row',
      items: [
        {
          label: 'Overflow Counter',
          props: {
            testId: 'badge-overflow',
            content: '999+',
            icon: '⚠',
            label: 'Critical Incidents',
            color: 'error',
            description: 'More than 999 unread critical incidents',
          },
        },
        {
          label: 'Standalone Indicator',
          props: {
            testId: 'badge-standalone',
            content: 'BETA',
            color: 'warning',
          },
        },
        {
          label: 'Zero Count & Long Label',
          props: {
            testId: 'badge-zero',
            content: 0,
            label: 'Localized Workspace Notification Queue',
            color: 'neutral',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises custom Svelte 5 `Snippet` host composition wrapping avatars, icon buttons, and status chips.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBadge,
      layout: 'row',
      items: [
        {
          props: {
            testId: 'badge-slot-avatar',
            color: 'success',
            position: 'below after',
            description: 'Available now',
            children: createRawSnippet(() => ({
              render: () =>
                '<span class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-white">AS</span>',
            })),
          },
        },
        {
          props: {
            testId: 'badge-slot-cart',
            content: 3,
            color: 'primary',
            children: createRawSnippet(() => ({
              render: () =>
                '<span class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800">🛒 Cart</span>',
            })),
          },
        },
        {
          props: {
            testId: 'badge-slot-build',
            content: 'LIVE',
            color: 'error',
            overlap: false,
            children: createRawSnippet(() => ({
              render: () =>
                '<span class="inline-flex items-center rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">Stream Studio</span>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies badge contrast and border clarity across Material 3 semantic intents under `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicBadge,
      layout: 'row',
      items: [
        { props: { testId: 'dark-badge-primary', content: 4, icon: '🔔', label: 'Inbox', color: 'primary' } },
        { props: { testId: 'dark-badge-success', label: 'Connected', color: 'success' } },
        { props: { testId: 'dark-badge-warning', content: '!', icon: '⚠', label: 'Warnings', color: 'warning' } },
        { props: { testId: 'dark-badge-error', content: '99+', icon: '🔥', label: 'Errors', color: 'error' } },
      ],
    },
  }),
};
