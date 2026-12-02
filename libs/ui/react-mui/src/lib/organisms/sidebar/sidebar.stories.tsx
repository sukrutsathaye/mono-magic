import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicChip } from '../../atoms/chip/chip';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicSidebar, type MagicSidebarProps } from './sidebar';

const DEFAULT_ITEMS: readonly MagicSidebarItem[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard', active: true },
  {
    id: 'projects',
    label: 'Projects',
    icon: 'folder',
    badgeCount: 4,
    children: [
      { id: 'design-system', label: 'Design System', icon: 'palette' },
      { id: 'telemetry', label: 'Telemetry', icon: 'sensors' },
    ],
  },
  { id: 'inbox', label: 'Inbox', icon: 'inbox', badgeCount: 12, badgeColor: 'error' },
];

const DEFAULT_GROUPS: readonly MagicSidebarGroup[] = [
  {
    id: 'platform',
    title: 'Platform',
    icon: 'hub',
    collapsible: true,
    defaultExpanded: true,
    items: [
      { id: 'analytics', label: 'Analytics', icon: 'analytics' },
      { id: 'deployments', label: 'Deployments', icon: 'rocket_launch', badgeCount: 2 },
    ],
  },
  {
    id: 'support',
    title: 'Support',
    collapsible: false,
    items: [
      { id: 'docs', label: 'Documentation', icon: 'menu_book' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

function StatefulSidebarDemo(args: MagicSidebarProps) {
  const [activeItemId, setActiveItemId] = useState(
    args.activeItemId ?? 'overview',
  );
  const [collapsed, setCollapsed] = useState(args.defaultCollapsed ?? false);

  return (
    <Box sx={{ minHeight: 420, display: 'flex' }}>
      <MagicSidebar
        {...args}
        activeItemId={activeItemId}
        collapsed={collapsed}
        onCollapsedChange={(next) => {
          setCollapsed(next);
          args.onCollapsedChange?.(next);
        }}
        onSelect={(item) => {
          setActiveItemId(item.id);
          args.onSelect?.(item);
        }}
      />
    </Box>
  );
}

/**
 * `MagicSidebar` is the Material 3 navigation drawer organism supporting
 * `persistent`, `mini`, and `modal` layouts, nested items, collapsible groups,
 * and active route highlighting.
 */
const meta: Meta<typeof MagicSidebar> = {
  title: 'Organisms/Sidebar',
  component: MagicSidebar,
  tags: ['autodocs', 'snapshot'],
  args: {
    variant: 'persistent',
    position: 'left',
    headerTitle: 'mono-magic',
    headerSubtitle: 'Design System',
    headerLogo: 'auto_awesome',
    items: DEFAULT_ITEMS,
    groups: DEFAULT_GROUPS,
    activeItemId: 'overview',
    showCollapseToggle: true,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    onSelect: fn(),
    onCollapsedChange: fn(),
    onOpenChange: fn(),
    onExpandedGroupsChange: fn(),
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['persistent', 'mini', 'modal'],
      table: { category: 'Appearance' },
    },
    position: {
      control: 'select',
      options: ['left', 'right'],
      table: { category: 'Layout' },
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
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
    showCollapseToggle: { control: 'boolean', table: { category: 'Behavior' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    loading: { control: 'boolean', table: { category: 'State' } },
  },
};

export default meta;
type Story = StoryObj<typeof MagicSidebar>;

export const Default: Story = {
  render: (args) => <StatefulSidebarDemo {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const inboxItem = canvas.getByText('Inbox');
    await userEvent.click(inboxItem);
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'inbox' }),
    );
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={3}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicSidebar {...args} variant="persistent" headerTitle="Persistent" />
      <MagicSidebar
        {...args}
        variant="mini"
        defaultCollapsed
        headerTitle="Mini Rail"
      />
      <Box sx={{ width: 340 }}>
        <MagicSidebar
          {...args}
          variant="modal"
          open
          disablePortal
          headerTitle="Modal Drawer"
        />
      </Box>
    </Stack>
  ),
};

export const SizesAndColors: Story = {
  render: (args) => (
    <Stack
      direction="row"
      spacing={2}
      sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
    >
      <MagicSidebar
        {...args}
        size="sm"
        color="secondary"
        width={220}
        groups={[]}
        headerTitle="Small Secondary"
      />
      <MagicSidebar
        {...args}
        size="md"
        color="success"
        width={240}
        groups={[]}
        headerTitle="Medium Success"
      />
      <MagicSidebar
        {...args}
        size="lg"
        color="tertiary"
        width={260}
        groups={[]}
        headerTitle="Large Tertiary"
      />
    </Stack>
  ),
};

export const DisabledAndLoading: Story = {
  render: (args) => (
    <Stack direction="row" spacing={3} sx={{ flexWrap: 'wrap' }}>
      <MagicSidebar {...args} groups={[]} disabled headerTitle="Disabled" />
      <MagicSidebar {...args} groups={[]} loading headerTitle="Loading" />
    </Stack>
  ),
};

export const ErrorAndEdgeCases: Story = {
  render: (args) => (
    <Stack direction="row" spacing={3} sx={{ flexWrap: 'wrap' }}>
      <MagicSidebar
        {...args}
        items={[
          {
            id: 'long',
            label: 'Very Long Navigation Item Label With Truncation Behavior',
            icon: 'warning',
            badgeCount: 99,
            badgeColor: 'error',
          },
          { id: 'locked', label: 'Locked Section', icon: 'lock', disabled: true },
        ]}
        groups={[]}
        color="error"
        headerTitle="Edge Cases"
      />
      <MagicSidebar
        {...args}
        items={[]}
        groups={[]}
        headerTitle="Empty Sidebar"
        footerContent={<Typography variant="caption">No routes configured</Typography>}
      />
    </Stack>
  ),
};

export const CustomSlotsAndComposition: Story = {
  render: (args) => (
    <MagicSidebar
      {...args}
      position="right"
      headerLogo={<MagicChip chips={[{ id: 'pro', label: 'PRO' }]} color="tertiary" size="xs" />}
      footerContent={
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Typography variant="caption" color="text.secondary">
            Workspace v2.4
          </Typography>
          <MagicChip chips={[{ id: 'beta', label: 'Beta' }]} size="xs" />
        </Stack>
      }
    />
  ),
};

export const DarkTheme: Story = {
  render: (args) => (
    <MagicMuiThemeProvider palette="dark-theme">
      <Box sx={{ p: 2, bgcolor: 'background.default' }}>
        <StatefulSidebarDemo {...args} />
      </Box>
    </MagicMuiThemeProvider>
  ),
};
