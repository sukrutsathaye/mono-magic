import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import MagicSidebar from './MagicSidebar.svelte';

const SAMPLE_ITEMS: MagicSidebarItem[] = [
  { id: 'home', label: 'Dashboard', icon: '🏠', active: true },
  {
    id: 'projects',
    label: 'Projects',
    icon: '📁',
    badgeCount: 5,
    children: [
      { id: 'proj-alpha', label: 'Alpha', icon: '⭐' },
      { id: 'proj-beta', label: 'Beta', icon: '⚡', disabled: true },
    ],
  },
  { id: 'settings', label: 'Settings', icon: '⚙️', disabled: true },
];

const SAMPLE_GROUPS: MagicSidebarGroup[] = [
  {
    id: 'workspace',
    title: 'Workspace',
    icon: '🧩',
    collapsible: true,
    defaultExpanded: true,
    items: [
      { id: 'analytics', label: 'Analytics', icon: '📊', badgeCount: 2 },
      { id: 'reports', label: 'Reports', icon: '📄' },
    ],
  },
  {
    id: 'resources',
    title: 'Resources',
    icon: '📚',
    collapsible: false,
    items: [{ id: 'docs', label: 'Documentation', icon: '📖' }],
  },
];

describe('MagicSidebar (svelte-tw)', () => {
  it('renders header, flat/nested items, badges, footer, and calls onSelect', async () => {
    const onSelect = vi.fn();
    render(MagicSidebar, {
      props: {
        testId: 'sidebar',
        headerTitle: 'mono-magic',
        headerSubtitle: 'Workspace',
        headerLogo: '✨',
        items: SAMPLE_ITEMS,
        footerContent: 'v1.0.0',
        onSelect,
      },
    });

    expect(screen.getByTestId('sidebar')).toBeTruthy();
    expect(screen.getByText('mono-magic')).toBeTruthy();
    expect(screen.getByText('Alpha')).toBeTruthy();
    expect(screen.getByText('v1.0.0')).toBeTruthy();

    await fireEvent.click(screen.getByTestId('sidebar-item-proj-alpha'));
    expect(onSelect).toHaveBeenCalledWith(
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

    render(MagicSidebar, {
      props: {
        testId: 'sidebar',
        items: [cyclicA, deepItem, { id: 'locked', label: 'Locked', disabled: true }],
        activeItemId: 'a',
        onSelect,
      },
    });

    expect(screen.getByText('Node A')).toBeTruthy();
    expect(screen.getByText('Node B')).toBeTruthy();
    expect(screen.getByText('Depth 4')).toBeTruthy();
    expect(screen.queryByText('Depth 5')).toBeNull();

    await fireEvent.click(screen.getByTestId('sidebar-item-locked'));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('supports mini collapse toggle, collapsible groups, and modal inline close', async () => {
    const onCollapsedChange = vi.fn();
    const onOpenChange = vi.fn();

    render(MagicSidebar, {
      props: {
        testId: 'mini',
        variant: 'mini',
        headerTitle: 'Hidden',
        items: SAMPLE_ITEMS,
        groups: SAMPLE_GROUPS,
        showCollapseToggle: true,
        onCollapsedChange,
      },
    });

    expect(screen.queryByText('Hidden')).toBeNull();
    await fireEvent.click(screen.getByTestId('mini-collapse-toggle'));
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('Hidden')).toBeTruthy();

    render(MagicSidebar, {
      props: {
        testId: 'modal',
        variant: 'modal',
        position: 'right',
        open: true,
        disablePortal: true,
        headerTitle: 'Drawer',
        items: SAMPLE_ITEMS,
        groups: SAMPLE_GROUPS,
        onOpenChange,
      },
    });

    expect(screen.getByTestId('modal-modal-inline')).toBeTruthy();
    await fireEvent.click(screen.getByTestId('modal-close'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('respects disabled and loading states', async () => {
    const onCollapsedChange = vi.fn();
    render(MagicSidebar, {
      props: {
        testId: 'disabled-sb',
        items: SAMPLE_ITEMS,
        showCollapseToggle: true,
        disabled: true,
        loading: true,
        onCollapsedChange,
      },
    });

    const nav = screen.getByTestId('disabled-sb');
    expect(nav.getAttribute('aria-disabled')).toBe('true');
    expect(nav.getAttribute('aria-busy')).toBe('true');

    await fireEvent.click(screen.getByTestId('disabled-sb-collapse-toggle'));
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });
});
