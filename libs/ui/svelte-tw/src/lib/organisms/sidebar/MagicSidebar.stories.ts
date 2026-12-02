import { createRawSnippet } from 'svelte';
import type { Meta, StoryObj } from '@storybook/svelte-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import StoryMatrix from '../../../../.storybook/StoryMatrix.svelte';
import MagicSidebar from './MagicSidebar.svelte';

const DEFAULT_ITEMS: MagicSidebarItem[] = [
  { id: 'overview', label: 'Overview', icon: '🏠', active: true },
  {
    id: 'projects',
    label: 'Projects',
    icon: '📁',
    badgeCount: 4,
    children: [
      { id: 'design-system', label: 'Design System', icon: '🎨' },
      { id: 'telemetry', label: 'Telemetry', icon: '📡' },
    ],
  },
  { id: 'inbox', label: 'Inbox', icon: '📥', badgeCount: 12, badgeColor: 'error' },
];

const DEFAULT_GROUPS: MagicSidebarGroup[] = [
  {
    id: 'platform',
    title: 'Platform',
    icon: '🧩',
    collapsible: true,
    defaultExpanded: true,
    items: [
      { id: 'analytics', label: 'Analytics', icon: '📊' },
      { id: 'deployments', label: 'Deployments', icon: '🚀', badgeCount: 2 },
    ],
  },
  {
    id: 'support',
    title: 'Support',
    collapsible: false,
    items: [
      { id: 'docs', label: 'Documentation', icon: '📖' },
      { id: 'settings', label: 'Settings', icon: '⚙️' },
    ],
  },
];

const meta: Meta<typeof MagicSidebar> = {
  title: 'Organisms/Sidebar',
  component: MagicSidebar,
  tags: ['autodocs', 'snapshot'],
  args: {
    testId: 'magic-sidebar',
    variant: 'persistent',
    position: 'left',
    headerTitle: 'mono-magic',
    headerSubtitle: 'Design System',
    headerLogo: '✨',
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
      options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'],
      table: { category: 'Appearance' },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      table: { category: 'Appearance' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId('magic-sidebar-item-inbox'));
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'inbox' }),
    );
  },
};

export const Variants: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSidebar,
      layout: 'row',
      items: [
        {
          label: 'Persistent',
          props: {
            testId: 'sb-persistent',
            variant: 'persistent',
            headerTitle: 'Persistent',
            headerLogo: '✨',
            items: DEFAULT_ITEMS,
            groups: DEFAULT_GROUPS,
          },
        },
        {
          label: 'Mini Rail',
          props: {
            testId: 'sb-mini',
            variant: 'mini',
            defaultCollapsed: true,
            headerTitle: 'Mini Rail',
            headerLogo: '✨',
            items: DEFAULT_ITEMS,
          },
        },
        {
          label: 'Modal Inline',
          props: {
            testId: 'sb-modal',
            variant: 'modal',
            open: true,
            disablePortal: true,
            headerTitle: 'Modal Drawer',
            items: DEFAULT_ITEMS,
          },
        },
      ],
    },
  }),
};

export const SizesAndColors: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSidebar,
      layout: 'row',
      items: [
        {
          label: 'Small Secondary',
          props: {
            testId: 'sb-sm',
            size: 'sm',
            color: 'secondary',
            width: 220,
            headerTitle: 'Small Secondary',
            items: DEFAULT_ITEMS,
          },
        },
        {
          label: 'Large Tertiary',
          props: {
            testId: 'sb-lg',
            size: 'lg',
            color: 'tertiary',
            width: 260,
            headerTitle: 'Large Tertiary',
            items: DEFAULT_ITEMS,
          },
        },
      ],
    },
  }),
};

export const DisabledAndLoading: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSidebar,
      layout: 'row',
      items: [
        {
          label: 'Disabled',
          props: {
            testId: 'sb-disabled',
            disabled: true,
            headerTitle: 'Disabled',
            items: DEFAULT_ITEMS,
          },
        },
        {
          label: 'Loading',
          props: {
            testId: 'sb-loading',
            loading: true,
            headerTitle: 'Loading',
            items: DEFAULT_ITEMS,
          },
        },
      ],
    },
  }),
};

export const ErrorAndEdgeCases: Story = {
  render: () => ({
    Component: StoryMatrix,
    props: {
      component: MagicSidebar,
      layout: 'row',
      items: [
        {
          label: 'Long & Locked',
          props: {
            testId: 'sb-edge',
            color: 'error',
            headerTitle: 'Edge Cases',
            items: [
              {
                id: 'long',
                label: 'Very Long Navigation Item Label With Truncation',
                icon: '⚠️',
                badgeCount: 99,
                badgeColor: 'error',
              },
              { id: 'locked', label: 'Locked Section', icon: '🔒', disabled: true },
            ],
          },
        },
        {
          label: 'Empty',
          props: {
            testId: 'sb-empty',
            headerTitle: 'Empty Sidebar',
            items: [],
            footerContent: 'No routes configured',
          },
        },
      ],
    },
  }),
};

export const CustomSlotsAndComposition: Story = {
  args: {
    position: 'right',
    headerLogoSlot: createRawSnippet(() => ({
      render: () => `<span style="padding:2px 6px;border-radius:999px;background:#7e57c2;color:#fff;font-size:10px;font-weight:700;">PRO</span>`,
    })),
    footerSlot: createRawSnippet(() => ({
      render: () => `<div style="display:flex;justify-content:space-between;align-items:center;"><span>Workspace v2.4</span><strong>Beta</strong></div>`,
    })),
  },
};

export const DarkTheme: Story = {
  globals: { theme: 'dark-theme' },
  args: {
    testId: 'sb-dark',
  },
};
