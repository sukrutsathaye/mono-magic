import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import { createMagicVuetify } from '../../vuetify';
import MagicSidebar from './MagicSidebar.vue';

const SAMPLE_ITEMS: MagicSidebarItem[] = [
  { id: 'home', label: 'Dashboard', icon: 'dashboard', active: true },
  {
    id: 'projects',
    label: 'Projects',
    icon: 'folder',
    badgeCount: 5,
    children: [
      { id: 'proj-alpha', label: 'Alpha', icon: 'star' },
      { id: 'proj-beta', label: 'Beta', icon: 'bolt', disabled: true },
    ],
  },
  { id: 'settings', label: 'Settings', icon: 'settings', disabled: true },
];

const SAMPLE_GROUPS: MagicSidebarGroup[] = [
  {
    id: 'workspace',
    title: 'Workspace',
    icon: 'workspaces',
    collapsible: true,
    defaultExpanded: true,
    items: [
      { id: 'analytics', label: 'Analytics', icon: 'analytics', badgeCount: 2 },
      { id: 'reports', label: 'Reports', icon: 'description' },
    ],
  },
  {
    id: 'resources',
    title: 'Resources',
    icon: 'book',
    collapsible: false,
    items: [{ id: 'docs', label: 'Documentation', icon: 'menu_book' }],
  },
];

function mountSidebar(props: InstanceType<typeof MagicSidebar>['$props']) {
  return mount(MagicSidebar, {
    props,
    global: { plugins: [createMagicVuetify()] },
  });
}

describe('MagicSidebar (vue-vuetify)', () => {
  it('renders header, flat/nested items, badges, footer, and emits select', async () => {
    const onSelect = vi.fn();
    const wrapper = mountSidebar({
      testId: 'sidebar',
      headerTitle: 'mono-magic',
      headerSubtitle: 'Workspace',
      headerLogo: 'auto_awesome',
      items: SAMPLE_ITEMS,
      footerContent: 'v1.0.0',
      onSelect,
    });

    expect(wrapper.find('[data-testid="sidebar"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('mono-magic');
    expect(wrapper.text()).toContain('Alpha');
    expect(wrapper.text()).toContain('v1.0.0');

    await wrapper.find('[data-testid="sidebar-item-proj-alpha"]').trigger('click');
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'proj-alpha' }),
    );
    expect(wrapper.emitted('select')?.[0]?.[0]).toEqual(
      expect.objectContaining({ id: 'proj-alpha' }),
    );
  });

  it('guards against cyclic and overly deep nested items and ignores disabled items', async () => {
    const onSelect = vi.fn();
    const cyclicA: MagicSidebarItem = { id: 'a', label: 'Node A', children: [] };
    const cyclicB: MagicSidebarItem = { id: 'b', label: 'Node B', children: [cyclicA] };
    (cyclicA as unknown as { children: MagicSidebarItem[] }).children = [cyclicB];

    const deepItem: MagicSidebarItem = {
      id: 'd0',
      label: 'Depth 0',
      children: [
        {
          id: 'd1',
          label: 'Depth 1',
          children: [
            {
              id: 'd2',
              label: 'Depth 2',
              children: [
                {
                  id: 'd3',
                  label: 'Depth 3',
                  children: [
                    {
                      id: 'd4',
                      label: 'Depth 4',
                      children: [{ id: 'd5', label: 'Depth 5' }],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };

    const wrapper = mountSidebar({
      testId: 'sidebar',
      items: [cyclicA, deepItem, { id: 'locked', label: 'Locked', disabled: true }],
      activeItemId: 'a',
      onSelect,
    });

    expect(wrapper.text()).toContain('Node A');
    expect(wrapper.text()).toContain('Node B');
    expect(wrapper.text()).toContain('Depth 4');
    expect(wrapper.text()).not.toContain('Depth 5');

    await wrapper.find('[data-testid="sidebar-item-locked"]').trigger('click');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('supports collapsible groups, mini collapse toggle, and modal inline close', async () => {
    const onCollapsedChange = vi.fn();
    const onOpenChange = vi.fn();

    const mini = mountSidebar({
      testId: 'mini',
      variant: 'mini',
      headerTitle: 'Hidden',
      items: SAMPLE_ITEMS,
      groups: SAMPLE_GROUPS,
      showCollapseToggle: true,
      onCollapsedChange,
    });
    expect(mini.text()).not.toContain('Hidden');
    await mini.find('[data-testid="mini-collapse-toggle"]').trigger('click');
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
    expect(mini.text()).toContain('Hidden');

    const modal = mountSidebar({
      testId: 'modal',
      variant: 'modal',
      position: 'right',
      open: true,
      disablePortal: true,
      headerTitle: 'Drawer',
      items: SAMPLE_ITEMS,
      groups: SAMPLE_GROUPS,
      onOpenChange,
    });
    expect(modal.find('[data-testid="modal-modal-inline"]').exists()).toBe(true);
    await modal.find('[data-testid="modal-close"]').trigger('click');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('respects disabled and loading states', async () => {
    const onCollapsedChange = vi.fn();
    const wrapper = mountSidebar({
      testId: 'disabled-sb',
      items: SAMPLE_ITEMS,
      showCollapseToggle: true,
      disabled: true,
      loading: true,
      onCollapsedChange,
    });

    const nav = wrapper.find('[data-testid="disabled-sb"]');
    expect(nav.attributes('aria-disabled')).toBe('true');
    expect(nav.attributes('aria-busy')).toBe('true');

    await wrapper.find('[data-testid="disabled-sb-collapse-toggle"]').trigger('click');
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });
});
