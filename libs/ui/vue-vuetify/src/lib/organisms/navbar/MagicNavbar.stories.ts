import { computed, ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicNavItem, MagicThemeMode, MenuItem } from '@mono-magic/atomic-design-interfaces';
import MagicButton from '../../atoms/button/MagicButton.vue';
import MagicNavbar from './MagicNavbar.vue';

const ITEMS: MagicNavItem[] = [
  { id: 'showcases', label: 'Showcases', active: true, badgeCount: 5 },
  { id: 'coverage', label: 'Coverage' },
  { id: 'docs', label: 'Docs', disabled: true },
];

const USER_MENU: MenuItem[] = [
  { id: 'profile', label: 'Profile Settings', icon: 'person' },
  { id: 'tokens', label: 'API Tokens', icon: 'key' },
  { id: 'logout', label: 'Sign Out', icon: 'logout' },
];

/**
 * `MagicNavbar` is a responsive top application bar organism built on Vuetify 3's
 * `v-toolbar` (`tag="header"`), composing `MagicButton`, `MagicBadge`, `MagicSearchBar`,
 * `MagicAvatar`, and `MagicMenu` for workspace navigation, search, theme cycling,
 * notifications, and user profile actions.
 *
 * - **Composed Atoms & Molecules**: `MagicBadge`, `MagicButton`, `MagicAvatar`, `MagicMenu`, `MagicSearchBar`.
 * - **Vuetify Primitives**: `v-toolbar`, `v-spacer`.
 * - **Named Slots**: `#brand` and `#actions`.
 * - **References**:
 *   - [Material 3 Top App Bar](https://m3.material.io/components/top-app-bar/overview)
 *   - [Vuetify 3 Toolbars (`v-toolbar`)](https://vuetifyjs.com/en/components/toolbars/)
 */
const meta: Meta<typeof MagicNavbar> = {
  title: 'Organisms/Navbar',
  component: MagicNavbar,
  tags: ['autodocs', 'snapshot'],
  parameters: {
    docs: {
      description: {
        component:
          '`MagicNavbar` wraps Vuetify 3 `v-toolbar` with primary nav links, badge counts, integrated `MagicSearchBar`, `light`/`dark`/`system` theme cycling, notification badge button, and `MagicAvatar` + `MagicMenu` account dropdown.',
      },
    },
  },
  argTypes: {
    brandTitle: {
      control: 'text',
      description: 'Application or workspace title rendered in the leading brand slot.',
      table: { category: 'Content' },
    },
    items: {
      control: 'object',
      description: 'Primary navigation items with active, disabled, and `badgeCount` metadata.',
      table: { category: 'Content' },
    },
    searchPlaceholder: {
      control: 'text',
      description: 'Placeholder text for the integrated `MagicSearchBar`.',
      table: { category: 'Content' },
    },
    notificationCount: {
      control: { type: 'number', min: 0 },
      description: 'Unread notification count badge on the bell button (`0` hides the badge).',
      table: { category: 'Content' },
    },
    userName: {
      control: 'text',
      description: 'Authenticated user display name used for avatar initials and ARIA labeling.',
      table: { category: 'Content' },
    },
    userAvatarSrc: {
      control: 'text',
      description: 'Optional image URL for the user profile `MagicAvatar`.',
      table: { category: 'Content' },
    },
    userMenuItems: {
      control: 'object',
      description: 'Dropdown menu items attached to the user avatar via `MagicMenu`.',
      table: { category: 'Content' },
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
      description: 'Semantic Material 3 toolbar background color intent.',
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Standardized atomic size token.',
      table: { category: 'Appearance' },
    },
    elevated: {
      control: 'boolean',
      description: 'Applies toolbar shadow elevation when true (`0` when false).',
      table: { category: 'Appearance' },
    },
    elevation: {
      control: { type: 'number', min: 0, max: 24 },
      description: 'Custom Vuetify elevation level applied when `elevated` is true.',
      table: { category: 'Appearance' },
    },
    sticky: {
      control: 'boolean',
      description: 'Pins the navbar to `top: 0` with `position: sticky`.',
      table: { category: 'Layout' },
    },
    searchQuery: {
      control: 'text',
      description: 'Controlled search query string.',
      table: { category: 'State' },
    },
    themeMode: {
      control: 'select',
      options: ['light', 'dark', 'system'],
      description: 'Current theme mode controlling the cycle icon (`light`, `dark`, `system`).',
      table: { category: 'State' },
    },
    searchable: {
      control: 'boolean',
      description: 'Renders the inline `MagicSearchBar` inside the trailing action group.',
      table: { category: 'Behavior' },
    },
    id: {
      control: 'text',
      description: 'Optional DOM `id` attribute.',
      table: { category: 'Accessibility' },
    },
    testId: {
      control: 'text',
      description: 'Deterministic `data-testid` selector.',
      table: { category: 'Accessibility' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible label for the `<header>` toolbar landmark.',
      table: { category: 'Accessibility' },
    },
    onNavigate: {
      action: 'navigate',
      description: 'Emitted when an enabled primary navigation item is clicked.',
      table: { category: 'Events' },
    },
    onSearchChange: {
      action: 'searchChange',
      description: 'Emitted when the navbar search query updates or submits.',
      table: { category: 'Events' },
    },
    onThemeModeChange: {
      action: 'themeModeChange',
      description: 'Emitted with the next `MagicThemeMode` when the theme button is clicked.',
      table: { category: 'Events' },
    },
    onNotificationClick: {
      action: 'notificationClick',
      description: 'Emitted when the notifications icon button is clicked.',
      table: { category: 'Events' },
    },
    onUserMenuSelect: {
      action: 'userMenuSelect',
      description: 'Emitted when a user dropdown menu item is selected.',
      table: { category: 'Events' },
    },
    brand: {
      control: false,
      description: 'Custom leading brand logo/title slot overriding `brandTitle`.',
      table: { category: 'Slots' },
    },
    actions: {
      control: false,
      description: 'Trailing action slot appended after the user avatar/menu.',
      table: { category: 'Slots' },
    },
  },
  args: {
    brandTitle: 'mono-magic',
    items: ITEMS,
    searchable: true,
    searchPlaceholder: 'Search...',
    themeMode: 'system',
    notificationCount: 2,
    userName: 'Sukrut Sathaye',
    userMenuItems: [],
    elevated: true,
    elevation: 2,
    sticky: false,
    color: 'primary',
    size: 'md',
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
 * Interactive playground verifying primary navigation item activation and spy callback.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Coverage' }));
    await expect(args.onNavigate).toHaveBeenCalled();
  },
};

/**
 * Compares full-featured elevated navbar (search + notifications + user menu) against flat minimal header.
 */
export const Variants: Story = {
  render: () => ({
    components: { MagicNavbar },
    setup: () => ({ items: ITEMS, userMenu: USER_MENU }),
    template: `
      <div class="d-flex flex-column ga-4">
        <MagicNavbar
          brand-title="mono-magic"
          :items="items"
          searchable
          theme-mode="light"
          :notification-count="4"
          user-name="Sukrut Sathaye"
          :user-menu-items="userMenu"
          elevated
        />
        <MagicNavbar
          brand-title="Minimal Docs"
          :items="items.slice(0, 2)"
          :elevated="false"
          color="neutral"
        />
      </div>
    `,
  }),
};

/**
 * Showcases `primary`, `secondary`, `tertiary`, and `neutral` Material 3 toolbar color intents.
 */
export const SizesAndColors: Story = {
  render: () => ({
    components: { MagicNavbar },
    setup: () => ({ items: ITEMS.slice(0, 2) }),
    template: `
      <div class="d-flex flex-column ga-3">
        <MagicNavbar brand-title="Primary" color="primary" :items="items" user-name="Ada Lovelace" />
        <MagicNavbar brand-title="Secondary" color="secondary" :items="items" user-name="Grace Hopper" />
        <MagicNavbar brand-title="Tertiary" color="tertiary" :items="items" user-name="Alan Turing" />
        <MagicNavbar brand-title="Neutral" color="neutral" :items="items" user-name="Margaret Hamilton" />
      </div>
    `,
  }),
};

/**
 * Stateful interactive navbar demonstrating live route switching, theme mode cycling, and notification clearing.
 */
export const InteractiveStates: Story = {
  render: () => ({
    components: { MagicNavbar },
    setup() {
      const activeId = ref('showcases');
      const mode = ref<MagicThemeMode>('system');
      const unread = ref(3);
      const navItems = computed<MagicNavItem[]>(() => [
        { id: 'showcases', label: 'Showcases', active: activeId.value === 'showcases', badgeCount: 6 },
        { id: 'coverage', label: 'Coverage', active: activeId.value === 'coverage' },
        { id: 'roadmap', label: 'Roadmap', active: activeId.value === 'roadmap' },
      ]);
      return { activeId, mode, unread, navItems, userMenu: USER_MENU };
    },
    template: `
      <div class="d-flex flex-column ga-2">
        <MagicNavbar
          brand-title="mono-magic"
          :items="navItems"
          :theme-mode="mode"
          :notification-count="unread"
          user-name="Sukrut Sathaye"
          :user-menu-items="userMenu"
          @navigate="(item) => (activeId = item.id)"
          @theme-mode-change="(next) => (mode = next)"
          @notification-click="unread = 0"
        />
        <span class="text-caption text-medium-emphasis">
          Active route: <strong>{{ activeId }}</strong> · Theme mode: <strong>{{ mode }}</strong> · Unread alerts: <strong>{{ unread }}</strong> (click bell to clear)
        </span>
      </div>
    `,
  }),
};

/**
 * Showcases locked `disabled` navigation items alongside enabled routes.
 */
export const DisabledAndLoading: Story = {
  render: () => ({
    components: { MagicNavbar },
    setup: () => ({
      items: [
        { id: 'public', label: 'Overview', active: true },
        { id: 'admin', label: 'Admin Console (Locked)', disabled: true },
        { id: 'billing', label: 'Billing (Locked)', disabled: true },
      ] as MagicNavItem[],
    }),
    template: `<MagicNavbar brand-title="Workspace" :items="items" color="secondary" />`,
  }),
};

/**
 * Exercises empty `items: []`, `notificationCount: 0` (hidden badge), and long brand titles.
 */
export const ErrorAndEdgeCases: Story = {
  render: () => ({
    components: { MagicNavbar },
    template: `
      <MagicNavbar
        brand-title="Enterprise Polyglot Design System Portal"
        :items="[]"
        :notification-count="0"
        theme-mode="dark"
        color="neutral"
      />
    `,
  }),
};

/**
 * Exercises `#brand` and `#actions` named slots alongside `userMenuItems` avatar menu composition.
 */
export const CustomSlotsAndComposition: Story = {
  render: () => ({
    components: { MagicNavbar, MagicButton },
    setup: () => ({ items: ITEMS.slice(0, 2), userMenu: USER_MENU }),
    template: `
      <MagicNavbar
        :items="items"
        user-name="Sukrut Sathaye"
        :user-menu-items="userMenu"
        color="neutral"
      >
        <template #brand>
          <div class="d-flex align-center ga-2">
            <span class="px-2 py-1 rounded bg-primary text-white text-caption font-weight-bold">MM</span>
            <span class="text-subtitle-1 font-weight-bold">mono-magic v24</span>
          </div>
        </template>
        <template #actions>
          <MagicButton label="Deploy" size="sm" variant="filled" color="primary" leading-icon="rocket-launch" />
        </template>
      </MagicNavbar>
    `,
  }),
};

/**
 * Verifies toolbar contrast, search input, badges, and avatar legibility in dark mode.
 */
export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  render: () => ({
    components: { MagicNavbar },
    setup: () => ({ items: ITEMS, userMenu: USER_MENU }),
    template: `
      <div class="d-flex flex-column ga-4">
        <MagicNavbar
          brand-title="mono-magic"
          :items="items"
          searchable
          theme-mode="dark"
          :notification-count="2"
          user-name="Sukrut Sathaye"
          :user-menu-items="userMenu"
          color="primary"
        />
        <MagicNavbar
          brand-title="Dark Surface"
          :items="items"
          theme-mode="dark"
          user-name="Sukrut Sathaye"
          color="neutral"
        />
      </div>
    `,
  }),
};
