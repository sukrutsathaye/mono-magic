import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { MagicNavItem, MenuItem } from '@mono-magic/atomic-design-interfaces';
import { MagicNavbarComponent } from './navbar.component';

const DEFAULT_ITEMS: readonly MagicNavItem[] = [
  { id: 'showcases', label: 'Showcases', icon: 'apps', active: true },
  { id: 'coverage', label: 'Coverage', icon: 'analytics', badgeCount: 3 },
  { id: 'docs', label: 'Docs', icon: 'menu_book' },
];

const USER_MENU_ITEMS: readonly MenuItem[] = [
  { id: 'profile', label: 'Profile', icon: 'person' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'logout', label: 'Sign out', icon: 'logout' },
];

/**
 * `MagicNavbarComponent` is the Material 3 top application bar organism composing
 * Angular Material `MatToolbar` with `MagicButtonComponent`, `MagicBadgeComponent`,
 * `MagicSearchBarComponent`, `MagicAvatarComponent`, `MagicMenuComponent`, and
 * `MagicProgressIndicatorComponent`.
 *
 * - **References**:
 *   - [Angular Material Toolbar](https://material.angular.dev/components/toolbar/overview)
 *   - [Material 3 Top App Bar](https://m3.material.io/components/top-app-bar/overview)
 */
const meta: Meta<MagicNavbarComponent> = {
  title: 'Organisms/Navbar',
  component: MagicNavbarComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    brandTitle: 'mono-magic',
    brandLogo: 'auto_awesome',
    items: DEFAULT_ITEMS,
    searchable: true,
    searchQuery: '',
    searchPlaceholder: 'Search components...',
    themeMode: 'light',
    sticky: false,
    elevated: true,
    notificationCount: 4,
    userName: 'Ada Lovelace',
    userMenuItems: USER_MENU_ITEMS,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    navigated: fn(),
    searchChange: fn(),
    themeModeChange: Object.assign(fn(), {
      subscribe: () => ({ unsubscribe: () => undefined }),
    }),
    notificationClick: fn(),
    userMenuSelect: fn(),
  },
  argTypes: {
    brandTitle: { control: 'text', table: { category: 'Content' } },
    brandLogo: { control: 'text', table: { category: 'Content' } },
    items: { control: 'object', table: { category: 'Content' } },
    searchable: { control: 'boolean', table: { category: 'Behavior' } },
    searchQuery: { control: 'text', table: { category: 'State' } },
    searchPlaceholder: { control: 'text', table: { category: 'Content' } },
    themeMode: {
      control: 'select',
      options: ['light', 'dark', 'system'],
      table: { category: 'State' },
    },
    sticky: { control: 'boolean', table: { category: 'Layout' } },
    elevated: { control: 'boolean', table: { category: 'Appearance' } },
    notificationCount: { control: 'number', table: { category: 'Content' } },
    userName: { control: 'text', table: { category: 'Content' } },
    userAvatarSrc: { control: 'text', table: { category: 'Content' } },
    userMenuItems: { control: 'object', table: { category: 'Content' } },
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
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    navigated: { action: 'navigated', table: { category: 'Events' } },
    searchChange: { action: 'searchChange', table: { category: 'Events' } },
    themeModeChange: {
      action: 'themeModeChange',
      table: { category: 'Events' },
    },
    notificationClick: {
      action: 'notificationClick',
      table: { category: 'Events' },
    },
    userMenuSelect: {
      action: 'userMenuSelect',
      table: { category: 'Events' },
    },
  },
};

export default meta;
type Story = StoryObj<MagicNavbarComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('mono-magic')).toBeTruthy();

    await userEvent.click(canvas.getByRole('button', { name: 'Coverage' }));
    await expect(args.navigated).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'coverage' }),
    );

    await userEvent.click(
      canvas.getByRole('button', { name: 'Theme mode: light' }),
    );
    await expect(args.themeModeChange).toHaveBeenCalledWith('dark');
  },
};

export const Variants: Story = {
  args: {
    brandTitle: 'Flat Neutral Surface',
    color: 'neutral',
    elevated: false,
    searchable: false,
  },
};

export const SizesAndColors: Story = {
  args: {
    brandTitle: 'Large Secondary Navbar',
    size: 'lg',
    color: 'secondary',
    searchable: false,
  },
};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    loading: true,
    searchable: false,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Showcases' });
    await expect(btn).toBeDisabled();
    await expect(args.navigated).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    brandTitle: 'Error Alert Mode',
    color: 'error',
    searchable: false,
    items: [
      { id: 'a', label: 'Overview', active: true },
      { id: 'b', label: 'Locked Section', disabled: true },
      { id: 'c', label: 'Incidents', badgeCount: 99 },
    ],
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    brandTitle: 'Portal Studio',
    searchable: true,
    notificationCount: 9,
    userName: 'Grace Hopper',
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    brandTitle: 'mono-magic Dark',
    themeMode: 'dark',
    color: 'neutral',
  },
};

