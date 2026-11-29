import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicNavbar from './MagicNavbar.svelte';

const ITEMS = [
  { id: 'overview', label: 'Overview', icon: '🏠', active: true },
  { id: 'components', label: 'Components', icon: '🧩', badgeCount: 31 },
  { id: 'tokens', label: 'Tokens', icon: '🎨' },
];

const USER_MENU = [
  { id: 'profile', label: 'Profile Settings', icon: '👤' },
  { id: 'tokens', label: 'API Keys', icon: '🔑' },
  { id: 'logout', label: 'Sign Out', icon: '🚪' },
];

/**
 * `MagicNavbar` is a top-level `<header>` application bar organism composing `MagicSearchBar`,
 * `MagicButton` (theme mode cycler & notifications), `MagicBadge` counters, `MagicAvatar`,
 * `MagicMenu` account dropdowns, and `MagicProgressIndicator` loading bars with Material 3
 * Tailwind CSS v4 tokens and custom Svelte 5 `brandSlot` / `actionsSlot` snippets.
 *
 * - **Composed Atoms & Molecules**: `MagicBadge`, `MagicButton`, `MagicProgressIndicator`, `MagicAvatar`, `MagicMenu`, `MagicSearchBar`.
 * - **Theme Cycling**: Cycles `light` -> `dark` -> `system` via `NAVBAR_THEME_MODES`.
 * - **References**:
 *   - [Material 3 Top App Bar](https://m3.material.io/components/top-app-bar/overview)
 *   - [Svelte 5 Snippets](https://svelte.dev/docs/svelte/snippet)
 */
const meta: Meta<typeof MagicNavbar> = {
  title: 'Organisms/Navbar',
  component: MagicNavbar,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicNavbar` delivers a responsive application header integrating primary navigation links, `MagicSearchBar`, theme mode cycling, notification badges, `MagicAvatar` / `MagicMenu` account controls, and `brandSlot` / `actionsSlot` extensibility.',
      },
    },
  },
  argTypes: {
    brandTitle: {
      control: 'text',
      description: 'Application brand title rendered in the left lockup.',
      table: { category: 'Content' },
    },
    brandLogo: {
      control: 'text',
      description: 'Optional leading brand icon or emoji glyph.',
      table: { category: 'Content' },
    },
    items: {
      control: 'object',
      description: 'Navigation link/button items (`id`, `label`, `href`, `icon`, `active`, `badgeCount`, `disabled`).',
      table: { category: 'Content' },
    },
    searchPlaceholder: {
      control: 'text',
      description: 'Placeholder text forwarded to the inline `MagicSearchBar`.',
      table: { category: 'Content' },
    },
    notificationCount: {
      control: 'number',
      description: 'Unread count rendered in an error `MagicBadge` over the bell button.',
      table: { category: 'Content' },
    },
    userName: {
      control: 'text',
      description: 'Authenticated user name displayed on `MagicAvatar` or `MagicMenu` trigger.',
      table: { category: 'Content' },
    },
    userAvatarSrc: {
      control: 'text',
      description: 'Optional image URL forwarded to `MagicAvatar`.',
      table: { category: 'Content' },
    },
    userMenuItems: {
      control: 'object',
      description: 'Dropdown `MenuItem` entries enabling the `MagicMenu` user switcher.',
      table: { category: 'Content' },
    },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      description: 'Semantic Material 3 color intent for active navigation pills, badges, and loading bar.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Atomic size token recorded on `data-size`.',
      table: { category: 'Appearance' },
    },
    elevated: {
      control: 'boolean',
      description: 'Applies subtle drop-shadow elevation beneath the header.',
      table: { category: 'Appearance' },
    },
    sticky: {
      control: 'boolean',
      description: 'Pins the navbar to the top viewport edge (`sticky top-0 z-40`).',
      table: { category: 'Layout' },
    },
    searchable: {
      control: 'boolean',
      description: 'Renders the compact `MagicSearchBar` inside the utility cluster.',
      table: { category: 'Behavior' },
    },
    themeMode: {
      control: 'select',
      options: ['light', 'dark', 'system'],
      description: 'Current theme mode (`$bindable`).',
      table: { category: 'State' },
    },
    searchQuery: {
      control: 'text',
      description: 'Current navbar search query (`$bindable`).',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables navigation items, search bar, theme toggle, notifications, and user menu.',
      table: { category: 'State' },
    },
    loading: {
      control: 'boolean',
      description: 'Renders a bottom-edge indeterminate `MagicProgressIndicator` bar.',
      table: { category: 'State' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` on the `<header>` element.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` prefix for nav items, search, theme, notifications, and user menu.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label on the `<header>` landmark.',
      table: { category: 'Accessibility' },
    },
    onNavigate: {
      action: 'onNavigate',
      description: 'Fired with `(item)` when an enabled navigation item is clicked.',
      table: { category: 'Events' },
    },
    onSearchChange: {
      action: 'onSearchChange',
      description: 'Fired with `(query)` when the navbar search bar changes or submits.',
      table: { category: 'Events' },
    },
    onThemeModeChange: {
      action: 'onThemeModeChange',
      description: 'Fired with the next `MagicThemeMode` when the theme button cycles.',
      table: { category: 'Events' },
    },
    onNotificationClick: {
      action: 'onNotificationClick',
      description: 'Fired when the notifications bell button is clicked.',
      table: { category: 'Events' },
    },
    onUserMenuSelect: {
      action: 'onUserMenuSelect',
      description: 'Fired with `(item)` when an entry in the user `MagicMenu` is selected.',
      table: { category: 'Events' },
    },
    brandSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` replacing `brandLogo` + `brandTitle`.',
      table: { category: 'Slots' },
    },
    actionsSlot: {
      control: false,
      description: 'Optional Svelte 5 `Snippet` appended to the right utility bar.',
      table: { category: 'Slots' },
    },
  },
  args: {
    brandTitle: 'Mono-Magic',
    brandLogo: '✨',
    items: ITEMS,
    searchable: true,
    themeMode: 'light',
    elevated: true,
    sticky: false,
    notificationCount: 4,
    userName: 'Ada Lovelace',
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    onNavigate: fn(),
    onSearchChange: fn(),
    onThemeModeChange: fn(),
    onNotificationClick: fn(),
    onUserMenuSelect: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Interactive playground verifying navigation link activation and `onNavigate` callback firing.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-navbar-item-components'));
    await expect(args.onNavigate).toHaveBeenCalledTimes(1);
    await expect(args.onNavigate).toHaveBeenCalledWith(ITEMS[1]);
  },
};

/**
 * Compares elevated full-featured headers against flat border-only headers and `MagicMenu` account switchers.
 */
export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNavbar,
      layout: 'column',
      items: [
        {
          label: 'Elevated Header + Search + Avatar',
          props: {
            testId: 'nav-var-elevated',
            brandTitle: 'Mono-Magic',
            brandLogo: '✨',
            items: ITEMS,
            searchable: true,
            elevated: true,
            notificationCount: 3,
            userName: 'Ada Lovelace',
            onThemeModeChange: fn(),
          },
        },
        {
          label: 'Flat Header + Account Menu Dropdown',
          props: {
            testId: 'nav-var-flat',
            brandTitle: 'Design Ops',
            brandLogo: '📐',
            items: ITEMS,
            elevated: false,
            userName: 'Grace Hopper',
            userMenuItems: USER_MENU,
          },
        },
      ],
    },
  }),
};

/**
 * Exercises semantic `ColorIntent` palettes (`primary`, `secondary`, `tertiary`, `success`) across sizes.
 */
export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNavbar,
      layout: 'column',
      items: [
        {
          label: 'Primary Intent (SM)',
          props: { testId: 'nav-col-pri', brandTitle: 'Primary App', brandLogo: '🔷', items: ITEMS, color: 'primary', size: 'sm', userName: 'AL' },
        },
        {
          label: 'Secondary Intent (MD)',
          props: { testId: 'nav-col-sec', brandTitle: 'Secondary Studio', brandLogo: '🟣', items: ITEMS, color: 'secondary', size: 'md', notificationCount: 9 },
        },
        {
          label: 'Tertiary Intent (LG)',
          props: { testId: 'nav-col-ter', brandTitle: 'Tertiary Cloud', brandLogo: '🟢', items: ITEMS, color: 'tertiary', size: 'lg', userName: 'Linus Torvalds' },
        },
      ],
    },
  }),
};

/**
 * Tests theme mode cycling (`light` -> `dark`), notification bell clicks, and user `MagicMenu` selection.
 */
export const InteractiveStates: Story = {
  args: {
    testId: 'magic-navbar-interactive',
    brandTitle: 'Mono-Magic',
    brandLogo: '✨',
    items: ITEMS,
    themeMode: 'light',
    notificationCount: 2,
    userName: 'Ada Lovelace',
    userMenuItems: USER_MENU,
    onThemeModeChange: fn(),
    onNotificationClick: fn(),
    onUserMenuSelect: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-navbar-interactive-theme'));
    await expect(args.onThemeModeChange).toHaveBeenCalledWith('dark');
    await userEvent.click(canvas.getByTestId('magic-navbar-interactive-notifications'));
    await expect(args.onNotificationClick).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByTestId('magic-navbar-interactive-user-menu-trigger'));
    await userEvent.click(canvas.getByTestId('magic-navbar-interactive-user-menu-item-0'));
    await expect(args.onUserMenuSelect).toHaveBeenCalledWith(USER_MENU[0]);
  },
};

/**
 * Showcases top-bar route transition `loading` indicators and globally `disabled` navigation controls.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNavbar,
      layout: 'column',
      items: [
        {
          label: 'Route Transition Loading Bar',
          props: {
            testId: 'nav-loading',
            brandTitle: 'Mono-Magic',
            brandLogo: '✨',
            items: ITEMS,
            loading: true,
            userName: 'Ada Lovelace',
          },
        },
        {
          label: 'Disabled Maintenance Mode Header',
          props: {
            testId: 'nav-disabled',
            brandTitle: 'Mono-Magic',
            brandLogo: '🔒',
            items: ITEMS,
            searchable: true,
            disabled: true,
            notificationCount: 5,
            userName: 'Locked Session',
            onThemeModeChange: fn(),
          },
        },
      ],
    },
  }),
};

/**
 * Exercises minimal unauthenticated chrome (no links, search, or user profile) and anchor `href` items.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNavbar,
      layout: 'column',
      items: [
        {
          label: 'Minimal Brand-Only Shell (Zero Links, Unsearchable)',
          props: {
            testId: 'nav-edge-minimal',
            brandTitle: 'Mono-Magic Auth',
            brandLogo: '🛡️',
            items: [],
            searchable: false,
          },
        },
        {
          label: 'Anchor Links + Disabled Admin Route + High Notification Count',
          props: {
            testId: 'nav-edge-links',
            brandTitle: 'Enterprise Console',
            notificationCount: 99,
            items: [
              { id: 'docs', label: 'Documentation', href: '#docs', active: true },
              { id: 'billing', label: 'Billing (Restricted)', disabled: true },
            ],
          },
        },
      ],
    },
  }),
};

/**
 * Demonstrates custom Svelte 5 `brandSlot` and `actionsSlot` snippets composed with primary links.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNavbar,
      layout: 'column',
      items: [
        {
          label: 'Custom brandSlot Badge & actionsSlot Status Pill',
          props: {
            testId: 'nav-slots',
            items: ITEMS,
            color: 'secondary',
            brandSlot: createRawSnippet(() => ({
              render: () =>
                '<div class="flex items-center gap-2"><span class="rounded-lg bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">MM</span><span class="text-sm font-bold text-slate-900 dark:text-slate-100">Polyglot Studio</span></div>',
            })),
            actionsSlot: createRawSnippet(() => ({
              render: () =>
                '<span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"><span>●</span><span>All Systems Healthy</span></span>',
            })),
          },
        },
      ],
    },
  }),
};

/**
 * Verifies dark surface background, active pill contrast, search input, and avatar badges in `dark-theme`.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicNavbar,
      layout: 'column',
      items: [
        {
          props: {
            testId: 'nav-dark',
            brandTitle: 'Mono-Magic',
            brandLogo: '🌙',
            items: ITEMS,
            searchable: true,
            themeMode: 'dark',
            notificationCount: 4,
            userName: 'Ada Lovelace',
            onThemeModeChange: fn(),
          },
        },
      ],
    },
  }),
};
