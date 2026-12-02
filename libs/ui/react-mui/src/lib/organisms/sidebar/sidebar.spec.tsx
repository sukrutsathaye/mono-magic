import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicMuiThemeProvider } from '../../theme/mui-theme';
import { MagicSidebar } from './sidebar';

const SAMPLE_ITEMS: readonly MagicSidebarItem[] = [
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

const SAMPLE_GROUPS: readonly MagicSidebarGroup[] = [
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
    id: 'static-group',
    title: 'Resources',
    icon: 'book',
    collapsible: false,
    items: [{ id: 'docs', label: 'Documentation', icon: 'menu_book' }],
  },
];

describe('MagicSidebar', () => {
  it('renders header, flat/nested items, badges, and footer in persistent mode', () => {
    const onSelect = vi.fn();
    render(
      <MagicMuiThemeProvider>
        <MagicSidebar
          testId="sidebar"
          headerTitle="mono-magic"
          headerSubtitle="Workspace"
          headerLogo="auto_awesome"
          items={SAMPLE_ITEMS}
          footerContent={<span>v1.0.0</span>}
          onSelect={onSelect}
        />
      </MagicMuiThemeProvider>,
    );

    expect(screen.getByTestId('sidebar')).toBeTruthy();
    expect(screen.getByText('mono-magic')).toBeTruthy();
    expect(screen.getByText('Workspace')).toBeTruthy();
    expect(screen.getByText('Dashboard')).toBeTruthy();
    expect(screen.getByText('Alpha')).toBeTruthy();
    expect(screen.getByText('v1.0.0')).toBeTruthy();

    fireEvent.click(screen.getByText('Alpha'));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'proj-alpha', label: 'Alpha' }),
    );
  });

  it('gives activeItemId precedence over item.active and ignores disabled items', () => {
    const onSelect = vi.fn();
    render(
      <MagicMuiThemeProvider>
        <MagicSidebar
          testId="sidebar"
          items={SAMPLE_ITEMS}
          activeItemId="projects"
          onSelect={onSelect}
        />
      </MagicMuiThemeProvider>,
    );

    fireEvent.click(screen.getByText('Settings'));
    expect(onSelect).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('Dashboard'));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'home' }),
    );
  });

  it('guards against cyclic and overly deep nested sidebar items', () => {
    const cyclicA: MagicSidebarItem = { id: 'a', label: 'Node A', children: [] };
    const cyclicB: MagicSidebarItem = {
      id: 'b',
      label: 'Node B',
      children: [cyclicA],
    };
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

    render(
      <MagicMuiThemeProvider>
        <MagicSidebar items={[cyclicA, deepItem]} />
      </MagicMuiThemeProvider>,
    );

    expect(screen.getByText('Node A')).toBeTruthy();
    expect(screen.getByText('Node B')).toBeTruthy();
    expect(screen.getByText('Depth 4')).toBeTruthy();
    expect(screen.queryByText('Depth 5')).toBeNull();
  });

  it('supports collapsible and static navigation groups', () => {
    const onExpandedGroupsChange = vi.fn();
    render(
      <MagicMuiThemeProvider>
        <MagicSidebar
          groups={SAMPLE_GROUPS}
          onExpandedGroupsChange={onExpandedGroupsChange}
        />
      </MagicMuiThemeProvider>,
    );

    expect(screen.getByText('Workspace')).toBeTruthy();
    expect(screen.getByText('Resources')).toBeTruthy();
    expect(screen.getByText('Documentation')).toBeTruthy();

    fireEvent.click(screen.getByText('Workspace'));
    expect(onExpandedGroupsChange).toHaveBeenCalledWith([]);
  });

  it('toggles mini-rail collapsed state and renders icon-only navigation', () => {
    const onCollapsedChange = vi.fn();
    render(
      <MagicMuiThemeProvider>
        <MagicSidebar
          testId="mini-sidebar"
          variant="mini"
          headerTitle="Hidden in Mini"
          items={SAMPLE_ITEMS}
          groups={SAMPLE_GROUPS}
          showCollapseToggle
          onCollapsedChange={onCollapsedChange}
        />
      </MagicMuiThemeProvider>,
    );

    expect(screen.queryByText('Hidden in Mini')).toBeNull();

    const toggleBtn = screen.getByTestId('mini-sidebar-collapse-toggle');
    fireEvent.click(toggleBtn);
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('Hidden in Mini')).toBeTruthy();
  });

  it('supports modal variant with disablePortal inline rendering and close controls', () => {
    const onOpenChange = vi.fn();
    const onSelect = vi.fn();

    const { rerender } = render(
      <MagicMuiThemeProvider>
        <MagicSidebar
          testId="modal-sidebar"
          variant="modal"
          position="right"
          open={false}
          disablePortal
          items={SAMPLE_ITEMS}
          onOpenChange={onOpenChange}
          onSelect={onSelect}
        />
      </MagicMuiThemeProvider>,
    );

    expect(screen.queryByTestId('modal-sidebar')).toBeNull();

    rerender(
      <MagicMuiThemeProvider>
        <MagicSidebar
          testId="modal-sidebar"
          variant="modal"
          position="right"
          open
          disablePortal
          headerTitle="Drawer Menu"
          items={SAMPLE_ITEMS}
          onOpenChange={onOpenChange}
          onSelect={onSelect}
        />
      </MagicMuiThemeProvider>,
    );

    expect(screen.getByTestId('modal-sidebar-modal-inline')).toBeTruthy();
    fireEvent.click(screen.getByTestId('modal-sidebar-close'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('renders loading, disabled, custom ReactNode logo, and forwards ref', () => {
    const ref = createRef<HTMLElement>();
    const onSelect = vi.fn();
    const onCollapsedChange = vi.fn();

    render(
      <MagicMuiThemeProvider>
        <MagicSidebar
          ref={ref}
          testId="disabled-sidebar"
          headerLogo={<span data-testid="custom-logo">LOGO</span>}
          headerTitle="Disabled"
          items={SAMPLE_ITEMS}
          showCollapseToggle
          disabled
          loading
          onSelect={onSelect}
          onCollapsedChange={onCollapsedChange}
          sx={{ borderRadius: 2 }}
        />
      </MagicMuiThemeProvider>,
    );

    const nav = screen.getByTestId('disabled-sidebar');
    expect(ref.current).toBe(nav);
    expect(nav.getAttribute('aria-disabled')).toBe('true');
    expect(nav.getAttribute('aria-busy')).toBe('true');
    expect(screen.getByTestId('custom-logo')).toBeTruthy();

    fireEvent.click(screen.getByTestId('disabled-sidebar-collapse-toggle'));
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });
});
