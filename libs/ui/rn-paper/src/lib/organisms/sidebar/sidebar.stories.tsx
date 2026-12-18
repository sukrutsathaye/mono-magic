import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Text, View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicChip } from '../../atoms/chip/chip';
import { MagicPaperProvider } from '../../theme/paper-theme';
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

function StatefulPaperSidebarDemo(args: MagicSidebarProps) {
  const [activeItemId, setActiveItemId] = useState(
    args.activeItemId ?? 'overview',
  );
  const [collapsed, setCollapsed] = useState(args.defaultCollapsed ?? false);

  return (
    <View style={{ minHeight: 420, flexDirection: 'row' }}>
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
    </View>
  );
}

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
  render: (args) => <StatefulPaperSidebarDemo {...args} />,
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
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
      <MagicSidebar {...args} variant="persistent" headerTitle="Persistent" />
      <MagicSidebar
        {...args}
        variant="mini"
        defaultCollapsed
        headerTitle="Mini Rail"
      />
      <View style={{ width: 340 }}>
        <MagicSidebar
          {...args}
          variant="modal"
          open
          disablePortal
          headerTitle="Modal Drawer"
        />
      </View>
    </View>
  ),
};

export const SizesAndColors: Story = {
  render: (args) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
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
    </View>
  ),
};

export const DisabledAndLoading: Story = {
  render: (args) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
      <MagicSidebar {...args} groups={[]} disabled headerTitle="Disabled" />
      <MagicSidebar {...args} groups={[]} loading headerTitle="Loading" />
    </View>
  ),
};

export const ErrorAndEdgeCases: Story = {
  render: (args) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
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
        footerContent={<Text style={{ fontSize: 12 }}>No routes configured</Text>}
      />
    </View>
  ),
};

export const CustomSlotsAndComposition: Story = {
  render: (args) => (
    <MagicSidebar
      {...args}
      position="right"
      headerLogo={<MagicChip chips={[{ id: 'pro', label: 'PRO' }]} color="tertiary" size="xs" />}
      footerContent={
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 12 }}>Workspace v2.4</Text>
          <MagicChip chips={[{ id: 'beta', label: 'Beta' }]} size="xs" />
        </View>
      }
    />
  ),
};

export const DarkTheme: Story = {
  render: (args) => (
    <MagicPaperProvider palette="dark-theme">
      <View style={{ padding: 16, backgroundColor: '#141218' }}>
        <StatefulPaperSidebarDemo {...args} />
      </View>
    </MagicPaperProvider>
  ),
};
