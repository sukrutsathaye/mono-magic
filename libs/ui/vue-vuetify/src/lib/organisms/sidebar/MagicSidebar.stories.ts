import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import MagicChip from '../../atoms/chip/MagicChip.vue';
import MagicSidebar from './MagicSidebar.vue';

const DEFAULT_ITEMS: MagicSidebarItem[] = [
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

const DEFAULT_GROUPS: MagicSidebarGroup[] = [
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
type Story = StoryObj<typeof MagicSidebar>;

export const Default: Story = {
  render: (args) => ({
    components: { MagicSidebar },
    setup() {
      const activeItemId = ref(args.activeItemId ?? 'overview');
      const collapsed = ref(args.defaultCollapsed ?? false);
      const { onSelect, ...restArgs } = args;
      const handleSelect = (item: MagicSidebarItem) => {
        activeItemId.value = item.id;
        onSelect?.(item);
      };
      return { restArgs, activeItemId, collapsed, handleSelect };
    },
    template: `
      <div style="min-height: 420px; display: flex;">
        <MagicSidebar
          v-bind="restArgs"
          :active-item-id="activeItemId"
          v-model:collapsed="collapsed"
          @select="handleSelect"
        />
      </div>
    `,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Inbox'));
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'inbox' }),
    );
    (document.activeElement as HTMLElement | null)?.blur?.();
    await new Promise((r) => setTimeout(r, 350));
  },
};

export const Variants: Story = {
  render: (args) => ({
    components: { MagicSidebar },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;">
        <MagicSidebar v-bind="args" variant="persistent" header-title="Persistent" />
        <MagicSidebar v-bind="args" variant="mini" :default-collapsed="true" header-title="Mini Rail" />
        <div style="width: 340px;">
          <MagicSidebar v-bind="args" variant="modal" :open="true" :disable-portal="true" header-title="Modal Drawer" />
        </div>
      </div>
    `,
  }),
};

export const SizesAndColors: Story = {
  render: (args) => ({
    components: { MagicSidebar },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start;">
        <MagicSidebar v-bind="args" size="sm" color="secondary" :width="220" :groups="[]" header-title="Small Secondary" />
        <MagicSidebar v-bind="args" size="md" color="success" :width="240" :groups="[]" header-title="Medium Success" />
        <MagicSidebar v-bind="args" size="lg" color="tertiary" :width="260" :groups="[]" header-title="Large Tertiary" />
      </div>
    `,
  }),
};

export const DisabledAndLoading: Story = {
  render: (args) => ({
    components: { MagicSidebar },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px;">
        <MagicSidebar v-bind="args" :groups="[]" :disabled="true" header-title="Disabled" />
        <MagicSidebar v-bind="args" :groups="[]" :loading="true" header-title="Loading" />
      </div>
    `,
  }),
};

export const ErrorAndEdgeCases: Story = {
  render: (args) => ({
    components: { MagicSidebar },
    setup: () => ({
      args,
      edgeItems: [
        {
          id: 'long',
          label: 'Very Long Navigation Item Label With Truncation Behavior',
          icon: 'warning',
          badgeCount: 99,
          badgeColor: 'error',
        },
        { id: 'locked', label: 'Locked Section', icon: 'lock', disabled: true },
      ],
    }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px;">
        <MagicSidebar v-bind="args" :items="edgeItems" :groups="[]" color="error" header-title="Edge Cases" />
        <MagicSidebar v-bind="args" :items="[]" :groups="[]" header-title="Empty Sidebar" footer-content="No routes configured" />
      </div>
    `,
  }),
};

export const CustomSlotsAndComposition: Story = {
  render: (args) => ({
    components: { MagicSidebar, MagicChip },
    setup: () => ({ args }),
    template: `
      <MagicSidebar v-bind="args" position="right">
        <template #headerLogo>
          <MagicChip :chips="[{ id: 'pro', label: 'PRO' }]" color="tertiary" size="xs" />
        </template>
        <template #footer>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span class="text-caption text-medium-emphasis">Workspace v2.4</span>
            <MagicChip :chips="[{ id: 'beta', label: 'Beta' }]" size="xs" />
          </div>
        </template>
      </MagicSidebar>
    `,
  }),
};

export const DarkTheme: Story = {
  render: (args) => ({
    components: { MagicSidebar },
    setup: () => ({ args }),
    template: `
      <v-theme-provider theme="dark-theme" with-background class="pa-4">
        <MagicSidebar v-bind="args" />
      </v-theme-provider>
    `,
  }),
};
