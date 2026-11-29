import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import MagicNavbar from './MagicNavbar.vue';

const ITEMS = [
  { id: 'showcases', label: 'Showcases', active: true, badgeCount: 5 },
  { id: 'coverage', label: 'Coverage' },
  { id: 'docs', label: 'Docs', disabled: true },
];

const meta: Meta<typeof MagicNavbar> = {
  title: 'Organisms/Navbar',
  component: MagicNavbar,
  tags: ['autodocs', 'snapshot'],
  argTypes: {
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'neutral'] },
    themeMode: { control: 'select', options: ['light', 'dark', 'system'] },
    searchable: { control: 'boolean' },
    elevated: { control: 'boolean' },
  },
  args: {
    brandTitle: 'mono-magic',
    items: ITEMS,
    searchable: true,
    themeMode: 'system',
    notificationCount: 2,
    userName: 'Sukrut Sathaye',
    color: 'primary',
    onNavigate: fn(),
    onThemeModeChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Coverage' }));
    await expect(args.onNavigate).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  args: { elevated: false, searchable: false },
};

export const SizesAndColors: Story = {
  args: { color: 'secondary' },
};

export const InteractiveStates: Story = {
  args: { themeMode: 'dark' },
};

export const DisabledAndLoading: Story = {
  args: { items: [{ id: 'd', label: 'Disabled', disabled: true }] },
};

export const ErrorAndEdgeCases: Story = {
  args: { items: [], notificationCount: 0 },
};

export const CustomSlotsAndComposition: Story = {
  args: { userMenuItems: [{ id: 'profile', label: 'Profile' }, { id: 'logout', label: 'Sign Out' }] },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark' },
};
