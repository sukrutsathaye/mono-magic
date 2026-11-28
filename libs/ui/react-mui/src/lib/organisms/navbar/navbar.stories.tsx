import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicNavItem,
  MagicThemeMode,
  MenuItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicChip } from '../../atoms/chip/chip';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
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

function StatefulNavbarDemo(args: MagicNavbarProps) {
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
 * `MagicNavbar` is the Material 3 top application bar organism composing MUI v9
 * `AppBar`/`Toolbar` with `MagicButton`, `MagicBadge`, `MagicSearchBar`,
 * `MagicAvatar`, `MagicMenu`, `MagicToolTip`, and `MagicProgressIndicator`.
 *
 * - **References**:
 *   - [Material 3 Top App Bar](https://m3.material.io/components/top-app-bar/overview)
 *   - [MUI App Bar](https://mui.com/material-ui/react-app-bar/)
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
    sx: { control: false, table: { category: 'Appearance' } },
    className: { control: 'text', table: { category: 'Appearance' } },
    ref: { control: false, table: { category: 'Accessibility' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicNavbar>;

export const Default: Story = {
  render: (args) => <StatefulNavbarDemo {...args} />,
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

    await userEvent.click(
      canvas.getByRole('button', { name: 'Notifications (4 unread)' }),
    );
    await expect(args.onNotificationClick).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack spacing={2}>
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
      <MagicNavbar
        {...args}
        brandTitle="Sticky Compact Bar"
        sticky
        size="sm"
        searchable={false}
      />
    </Stack>
  ),
};

export const SizesAndColors: Story = {
  render: (args) => (
    <Stack spacing={1.5}>
      <MagicNavbar
        {...args}
        brandTitle="XS Primary"
        size="xs"
        color="primary"
        searchable={false}
      />
      <MagicNavbar
        {...args}
        brandTitle="SM Secondary"
        size="sm"
        color="secondary"
        searchable={false}
      />
      <MagicNavbar
        {...args}
        brandTitle="MD Tertiary"
        size="md"
        color="tertiary"
        searchable={false}
      />
      <MagicNavbar
        {...args}
        brandTitle="LG Success"
        size="lg"
        color="success"
        searchable={false}
      />
      <MagicNavbar
        {...args}
        brandTitle="XL Neutral"
        size="xl"
        color="neutral"
        searchable={false}
      />
    </Stack>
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
    await expect(
      canvas.getByRole('progressbar', { name: 'Loading' }),
    ).toBeTruthy();
    const btn = canvas.getByRole('button', { name: 'Showcases' });
    await expect(btn).toBeDisabled();
    await expect(args.onNavigate).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  render: (args) => (
    <Stack spacing={2}>
      <MagicNavbar
        {...args}
        brandTitle="Empty Nav"
        items={[]}
        searchable={false}
        notificationCount={0}
      />
      <MagicNavbar
        {...args}
        brandTitle="Error Alert Mode — Very Long Application Title"
        color="error"
        items={[
          { id: 'a', label: 'Overview', active: true },
          { id: 'b', label: 'Locked Section', disabled: true },
          { id: 'c', label: 'Incidents', badgeCount: 99 },
        ]}
        searchable={false}
      />
    </Stack>
  ),
};

export const CustomSlotsAndComposition: Story = {
  args: {
    brandTitle: 'Portal Studio',
    actionsSlot: (
      <MagicChip
        chips={[{ label: 'v2.0 Beta' }]}
        color="secondary"
        variant="basic"
      />
    ),
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  render: (args) => (
    <MagicMuiThemeProvider palette="cyan-orange">
      <StatefulNavbarDemo {...args} themeMode="dark" color="neutral" />
    </MagicMuiThemeProvider>
  ),
};

