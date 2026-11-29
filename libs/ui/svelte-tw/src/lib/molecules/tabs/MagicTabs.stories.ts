import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import type { TabItem } from '@mono-magic/atomic-design-interfaces';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicTabs from './MagicTabs.svelte';

const ITEMS: readonly TabItem[] = [
  { id: 'overview', label: 'Overview', icon: '📋', content: 'Component architecture overview and usage guidelines.', badgeContent: 2 },
  { id: 'api', label: 'API', icon: '⚙️', content: 'Typed props, bindable runes, and event contracts.' },
  { id: 'a11y', label: 'Accessibility', icon: '♿', content: 'WAI-ARIA tablist & tabpanel compliance.', disabled: true },
];

/**
 * `MagicTabs` organizes related views into an accessible WAI-ARIA `tablist` and `tabpanel`
 * layout composing `MagicBadge` notification counters with Material 3 Tailwind CSS v4 tokens,
 * horizontal/vertical orientations, lazy panel mounting, and custom Svelte 5 `panelSlot` snippets.
 *
 * - **Composed Atoms**: `MagicBadge` (`size="xs"`) for inline tab counts.
 * - **Orientations & Modes**: `horizontal` or `vertical`, `scrollable` tab strips, and `lazy` mounting.
 * - **References**:
 *   - [Material 3 Tabs](https://m3.material.io/components/tabs/overview)
 *   - [Svelte 5 Snippets](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicTabs> = {
  title: 'Molecules/Tabs',
  component: MagicTabs,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicTabs` provides accessible horizontal and vertical tabbed navigation composing `MagicBadge` counters, `lazy` panel rendering, and parameterized Svelte 5 `panelSlot` snippets.',
      },
    },
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Ordered list of `TabItem` descriptors (label, icon, badgeContent, content, disabled).',
      table: { category: 'Content' },
    },
    activeTabId: {
      control: 'text',
      description: 'Controlled active tab identifier (`$bindable`).',
      table: { category: 'State' },
    },
    defaultActiveTabId: {
      control: 'text',
      description: 'Initial active tab identifier when uncontrolled.',
      table: { category: 'State' },
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Renders a top horizontal border strip or a left vertical rail.',
      table: { category: 'Layout' },
    },
    scrollable: {
      control: 'boolean',
      description: 'Enables horizontal overflow scrolling when tabs exceed container width.',
      table: { category: 'Layout' },
    },
    variant: {
      control: 'select',
      options: ['primary', 'secondary'],
      description: 'Material 3 tab bar visual variant.',
      table: { category: 'Appearance' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent applied to active tab text and `MagicBadge`s.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token recorded on `data-size`.',
      table: { category: 'Appearance' },
    },
    lazy: {
      control: 'boolean',
      description: 'Mounts only the currently active `tabpanel` into the DOM.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the root tabs container.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for tablist, tabs, and panels.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label applied to `role="tablist"`.',
      table: { category: 'Accessibility' },
    },
    ontabchange: {
      action: 'ontabchange',
      description: 'Fired with `(tabId, item)` when an enabled tab is clicked.',
      table: { category: 'Events' },
    },
    panelSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet<[TabItem]>` overriding default text panel rendering.',
      table: { category: 'Slots' },
    },
  },
  args: {
    items: ITEMS,
    defaultActiveTabId: 'overview',
    orientation: 'horizontal',
    variant: 'primary',
    scrollable: false,
    lazy: false,
    color: 'primary',
    size: 'md',
    ontabchange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground switching from `Overview` to `API` and verifying `ontabchange`.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-tabs-tab-api'));
    await expect(args.ontabchange).toHaveBeenCalledWith('api', ITEMS[1]);
  },
};

/**
 * Compares horizontal `primary`, horizontal `secondary`, and `vertical` rail orientations.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTabs,
      layout: 'column',
      items: [
        {
          label: 'Horizontal Primary (Icons + Badges)',
          props: { testId: 'tabs-var-pri', items: ITEMS, defaultActiveTabId: 'overview', variant: 'primary' },
        },
        {
          label: 'Horizontal Secondary',
          props: { testId: 'tabs-var-sec', items: ITEMS, defaultActiveTabId: 'api', variant: 'secondary' },
        },
        {
          label: 'Vertical Navigation Rail',
          props: { testId: 'tabs-var-vert', items: ITEMS, defaultActiveTabId: 'overview', orientation: 'vertical' },
        },
      ],
    },
  }),
};

/**
 * Exercises semantic `ColorIntent` palettes (`primary`, `secondary`, `tertiary`, `error`) and sizes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTabs,
      layout: 'column',
      items: [
        { label: 'Primary (SM)', props: { testId: 'tabs-col-pri', items: ITEMS, color: 'primary', size: 'sm' } },
        { label: 'Secondary (MD)', props: { testId: 'tabs-col-sec', items: ITEMS, color: 'secondary', size: 'md' } },
        { label: 'Tertiary (LG)', props: { testId: 'tabs-col-ter', items: ITEMS, color: 'tertiary', size: 'lg' } },
        { label: 'Error Alert Badges', props: { testId: 'tabs-col-err', items: ITEMS, color: 'error' } },
      ],
    },
  }),
};

/**
 * Verifies `lazy` tabpanel mounting and `aria-selected` state transitions when switching tabs.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-tabs-interactive',
    items: ITEMS,
    defaultActiveTabId: 'overview',
    lazy: true,
    ontabchange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByTestId('magic-tabs-interactive-panel-api')).toBeNull();
    await expect(canvas.getByTestId('magic-tabs-interactive-tab-a11y')).toBeDisabled();
    await userEvent.click(canvas.getByTestId('magic-tabs-interactive-tab-api'));
    await expect(args.ontabchange).toHaveBeenCalledWith('api', ITEMS[1]);
    await expect(canvas.getByTestId('magic-tabs-interactive-panel-api')).toBeVisible();
  },
};

/**
 * Showcases tab bars with individual locked tabs and completely disabled tab collections.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTabs,
      layout: 'column',
      items: [
        {
          label: 'All Tabs Disabled',
          props: {
            testId: 'tabs-dis-all',
            items: ITEMS.map((item) => ({ ...item, disabled: true })),
            defaultActiveTabId: 'overview',
          },
        },
      ],
    },
  }),
};

/**
 * Exercises single-tab views and `scrollable` overflow strips with many tabs.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTabs,
      layout: 'column',
      items: [
        {
          label: 'Single Tab Edge Case',
          props: {
            testId: 'tabs-edge-single',
            items: [{ id: 'only', label: 'Standalone View', content: 'Single tab content without siblings.' }],
          },
        },
        {
          label: 'Scrollable Multi-Tab Strip',
          props: {
            testId: 'tabs-edge-scroll',
            scrollable: true,
            defaultActiveTabId: 't3',
            items: [
              { id: 't1', label: 'Atoms (12)', content: 'Atoms catalog.' },
              { id: 't2', label: 'Molecules (16)', content: 'Molecules catalog.' },
              { id: 't3', label: 'Organisms (3)', badgeContent: 3, content: 'Organisms catalog.' },
              { id: 't4', label: 'Design Tokens', content: 'Tailwind v4 theme tokens.' },
              { id: 't5', label: 'Visual Snapshots', badgeContent: 248, content: 'Playwright baselines.' },
              { id: 't6', label: 'Coverage Gates', content: 'Vitest thresholds.' },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom parameterized Svelte 5 `panelSlot` snippets receiving the active `TabItem`.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTabs,
      layout: 'column',
      items: [
        {
          label: 'Custom panelSlot Snippet',
          props: {
            testId: 'tabs-slot-panel',
            items: ITEMS,
            defaultActiveTabId: 'overview',
            color: 'secondary',
            panelSlot: createRawSnippet<[TabItem]>((item) => ({
              render: () =>
                `<div class="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-sm text-slate-800 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-slate-100"><div class="font-semibold">${item().label} Panel</div><p class="mt-1 text-xs opacity-80">${item().content ?? ''}</p></div>`,
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies tab border dividers, active indicator contrast, and panel typography in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicTabs,
      layout: 'column',
      items: [
        { props: { testId: 'tabs-dark-horiz', items: ITEMS, defaultActiveTabId: 'overview', color: 'primary' } },
        { props: { testId: 'tabs-dark-vert', items: ITEMS, defaultActiveTabId: 'api', orientation: 'vertical', color: 'tertiary' } },
      ],
    },
  }),
};
