import type { Meta, StoryObj } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicSidebarComponent } from './sidebar.component';

const PRIMARY_ITEMS: readonly MagicSidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', active: true },
  {
    id: 'inbox',
    label: 'Inbox',
    icon: 'inbox',
    badgeCount: 5,
    badgeColor: 'error',
  },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
];

const NAV_GROUPS: readonly MagicSidebarGroup[] = [
  {
    id: 'workspace',
    title: 'Workspace',
    icon: 'workspaces',
    collapsible: true,
    defaultExpanded: true,
    items: [
      {
        id: 'projects',
        label: 'Projects',
        icon: 'folder',
        children: [
          { id: 'active', label: 'Active Sprints', icon: 'bolt' },
          { id: 'archived', label: 'Archived', icon: 'archive' },
        ],
      },
      { id: 'team', label: 'Team Members', icon: 'group' },
    ],
  },
  {
    id: 'system',
    title: 'System',
    icon: 'settings',
    collapsible: false,
    items: [{ id: 'preferences', label: 'Preferences', icon: 'tune' }],
  },
];

/**
 * `MagicSidebarComponent` is the Material 3 navigation drawer organism composing
 * `MagicListItemComponent`, `MagicBadgeComponent`, `MagicAccordionComponent`,
 * `MagicButtonComponent`, `MagicToolTipComponent`, and `MagicProgressIndicatorComponent`.
 *
 * - **References**:
 *   - [Material 3 Navigation Drawer](https://m3.material.io/components/navigation-drawer/overview)
 *   - [Angular Material Sidenav](https://material.angular.dev/components/sidenav/overview)
 */
const meta: Meta<MagicSidebarComponent> = {
  title: 'Organisms/Sidebar',
  component: MagicSidebarComponent,
  tags: ['autodocs', 'snapshot'],
  args: {
    headerTitle: 'mono-magic',
    headerSubtitle: 'Design System',
    headerLogo: 'auto_awesome',
    footerContent: 'Workspace v2.0',
    variant: 'persistent',
    position: 'left',
    width: 260,
    collapsedWidth: 72,
    items: PRIMARY_ITEMS,
    groups: NAV_GROUPS,
    showCollapseToggle: true,
    disablePortal: true,
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    openChange: fn(),
    collapsedChange: fn(),
    itemSelected: fn(),
    expandedGroupsChange: fn(),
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
    open: { control: 'boolean', table: { category: 'State' } },
    collapsed: { control: 'boolean', table: { category: 'State' } },
    defaultCollapsed: { control: 'boolean', table: { category: 'State' } },
    width: { control: 'number', table: { category: 'Layout' } },
    collapsedWidth: { control: 'number', table: { category: 'Layout' } },
    headerTitle: { control: 'text', table: { category: 'Content' } },
    headerSubtitle: { control: 'text', table: { category: 'Content' } },
    headerLogo: { control: 'text', table: { category: 'Content' } },
    footerContent: { control: 'text', table: { category: 'Content' } },
    items: { control: 'object', table: { category: 'Content' } },
    groups: { control: 'object', table: { category: 'Content' } },
    activeItemId: { control: 'text', table: { category: 'State' } },
    showCollapseToggle: { control: 'boolean', table: { category: 'Behavior' } },
    disablePortal: { control: 'boolean', table: { category: 'Behavior' } },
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
    openChange: { action: 'openChange', table: { category: 'Events' } },
    collapsedChange: {
      action: 'collapsedChange',
      table: { category: 'Events' },
    },
    itemSelected: { action: 'itemSelected', table: { category: 'Events' } },
    expandedGroupsChange: {
      action: 'expandedGroupsChange',
      table: { category: 'Events' },
    },
  },
};

export default meta;
type Story = StoryObj<MagicSidebarComponent>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('mono-magic')).toBeTruthy();

    await userEvent.click(canvas.getByText('Analytics'));
    await expect(args.itemSelected).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'analytics' }),
    );

    await userEvent.click(
      canvas.getByRole('button', { name: 'Collapse sidebar' }),
    );
    await expect(args.collapsedChange).toHaveBeenCalledWith(true);
  },
};

export const Variants: Story = {
  args: {
    variant: 'modal',
    open: true,
    disablePortal: true,
    headerTitle: 'Modal Drawer',
    items: PRIMARY_ITEMS,
    groups: [],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Close sidebar' }));
    await expect(args.openChange).toHaveBeenCalledWith(false);
  },
};

export const SizesAndColors: Story = {
  args: {
    headerTitle: 'Compact Secondary',
    size: 'sm',
    color: 'secondary',
    variant: 'mini',
    defaultCollapsed: true,
    items: PRIMARY_ITEMS,
    groups: [],
  },
};

export const DisabledAndLoading: Story = {
  args: {
    disabled: true,
    loading: true,
    items: PRIMARY_ITEMS,
    groups: [],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const collapseBtn = canvas.getByRole('button', { name: 'Collapse sidebar' });
    await expect(collapseBtn).toBeDisabled();
    await expect(args.collapsedChange).not.toHaveBeenCalled();
  },
};

export const ErrorAndEdgeCases: Story = {
  args: {
    headerTitle: 'Edge Cases',
    color: 'error',
    activeItemId: 'alerts',
    items: [
      { id: 'alerts', label: 'Critical Incidents & Long Navigation Label', icon: 'warning', badgeCount: 99, badgeColor: 'error' },
      { id: 'locked', label: 'Restricted Access', icon: 'lock', disabled: true },
    ],
    groups: [],
  },
};

export const CustomSlotsAndComposition: Story = {
  args: {
    headerTitle: 'Nested Workspace',
    position: 'right',
    items: PRIMARY_ITEMS,
    groups: NAV_GROUPS,
  },
};

export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: {
    headerTitle: 'mono-magic Dark',
    color: 'tertiary',
    items: PRIMARY_ITEMS,
    groups: NAV_GROUPS,
  },
};
