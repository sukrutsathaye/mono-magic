import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Text, View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicNavItem,
  MagicThemeMode,
  MenuItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicPaperProvider } from '../../theme/paper-theme';
import { MagicNavbar, type MagicNavbarProps } from './navbar';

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

function StatefulPaperNavbarDemo(args: MagicNavbarProps) {
  const [activeId, setActiveId] = useState(
    args.items?.find((item) => item.active)?.id ?? args.items?.[0]?.id ?? '',
  );
  const [query, setQuery] = useState(args.searchQuery ?? '');
  const [mode, setMode] = useState<MagicThemeMode>(args.themeMode ?? 'light');

  useEffect(() => {
    setQuery(args.searchQuery ?? '');
  }, [args.searchQuery]);

  useEffect(() => {
    if (args.themeMode) {
      setMode(args.themeMode);
    }
  }, [args.themeMode]);

  const reactiveItems = (args.items ?? []).map((item) => ({
    ...item,
    active: item.id === activeId,
  }));

  return (
    <MagicNavbar
      {...args}
      items={reactiveItems}
      searchQuery={query}
      themeMode={mode}
      onNavigate={(item) => {
        setActiveId(item.id);
        args.onNavigate?.(item);
      }}
      onSearchChange={(nextQuery) => {
        setQuery(nextQuery);
        args.onSearchChange?.(nextQuery);
      }}
      onThemeModeChange={(nextMode) => {
        setMode(nextMode);
        args.onThemeModeChange?.(nextMode);
      }}
    />
  );
}

/**
 * `MagicNavbar` is the Material 3 top application bar organism for
 * `@mono-magic/rn-paper` composing `Appbar.Header`, `MagicButton`, `MagicBadge`,
 * `MagicSearchBar`, `MagicAvatar`, `MagicMenu`, and `MagicProgressIndicator`.
 */
const meta: Meta<typeof MagicNavbar> = {
  title: 'Organisms/Navbar',
  component: MagicNavbar,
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
    onNavigate: fn(),
    onSearchChange: fn(),
    onThemeModeChange: fn(),
    onNotificationClick: fn(),
    onUserMenuSelect: fn(),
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
    onNavigate: { action: 'navigated', table: { category: 'Events' } },
    onSearchChange: { action: 'searchChanged', table: { category: 'Events' } },
    onThemeModeChange: {
      action: 'themeModeChanged',
      table: { category: 'Events' },
    },
    onNotificationClick: {
      action: 'notificationClicked',
      table: { category: 'Events' },
    },
    onUserMenuSelect: {
      action: 'userMenuSelected',
      table: { category: 'Events' },
    },
    actionsSlot: { control: false, table: { category: 'Slots' } },
    style: { control: false, table: { category: 'Appearance' } },
    ref: { control: false, table: { category: 'Accessibility' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicNavbar>;

export const Default: Story = {
  render: (args) => <StatefulPaperNavbarDemo {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('mono-magic')).toBeTruthy();

    await userEvent.click(canvas.getByRole('button', { name: 'Coverage' }));
    await expect(args.onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'coverage' }),
    );

    await userEvent.click(
      canvas.getByRole('button', { name: 'Theme mode: light' }),
    );
    await expect(args.onThemeModeChange).toHaveBeenCalledWith('dark');
  },
};

export const Variants: Story = {
  render: (args) => (
    <View style={{ gap: 12 }}>
      <MagicNavbar
        {...args}
        brandTitle="Elevated Primary"
        elevated
        searchable={false}
      />
      <MagicNavbar
        {...args}
        brandTitle="Flat Neutral Surface"
        color="neutral"
        elevated={false}
        searchable={false}
      />
    </View>
  ),
};

export const SizesAndColors: Story = {
  render: (args) => (
    <View style={{ gap: 10 }}>
      <MagicNavbar
        {...args}
        brandTitle="SM Secondary"
        size="sm"
        color="secondary"
        searchable={false}
      />
      <MagicNavbar
        {...args}
        brandTitle="LG Tertiary"
        size="lg"
        color="tertiary"
        searchable={false}
      />
    </View>
  ),
};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    loading: true,
    searchable: false,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('mono-magic')).toBeTruthy();
    await expect(args.onNavigate).not.toHaveBeenCalled();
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
    actionsSlot: <Text style={{ color: '#fff', fontWeight: '600' }}>Beta</Text>,
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  render: (args) => (
    <MagicPaperProvider palette="dark-theme">
      <StatefulPaperNavbarDemo {...args} themeMode="dark" color="neutral" />
    </MagicPaperProvider>
  ),
};

