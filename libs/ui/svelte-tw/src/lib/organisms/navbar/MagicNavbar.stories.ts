import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicNavbar from './MagicNavbar.svelte';

const ITEMS = [
  { id: 'overview', label: 'Overview', active: true },
  { id: 'components', label: 'Components', badgeCount: 31 },
  { id: 'tokens', label: 'Tokens' },
];

const meta: Meta<typeof MagicNavbar> = {
  title: 'Organisms/Navbar',
  component: MagicNavbar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'], table: { category: 'Color' } },
    themeMode: { control: 'select', options: ['light', 'dark', 'system'], table: { category: 'Appearance' } },
    searchable: { control: 'boolean', table: { category: 'Features' } },
    loading: { control: 'boolean', table: { category: 'State' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  },
  args: {
    brandTitle: 'Mono-Magic',
    brandLogo: '✨',
    items: ITEMS,
    searchable: true,
    themeMode: 'light',
    notificationCount: 4,
    userName: 'Ada Lovelace',
    onNavigate: fn(),
    onThemeModeChange: fn(),
    onNotificationClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-navbar-item-components'));
    await expect(args.onNavigate).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { elevated: false, sticky: true },
};

export const SizesAndColors: Story = {
  args: { color: 'secondary', size: 'lg' },
};

export const InteractiveStates: Story = {
  args: { userMenuItems: [{ id: 'profile', label: 'Profile' }, { id: 'logout', label: 'Sign out' }] },
};

export const DisabledAndLoading: Story = {
  args: { loading: true, disabled: true },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [], searchable: false, notificationCount: undefined, userName: undefined },
};

export const CustomSlotsAndComposition: Story = {
  args: { themeMode: 'dark' },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
