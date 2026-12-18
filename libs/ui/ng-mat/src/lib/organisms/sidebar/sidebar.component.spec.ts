import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type {
  MagicSidebarGroup,
  MagicSidebarItem,
} from '@mono-magic/atomic-design-interfaces';
import { MagicSidebarComponent } from './sidebar.component';

const FLAT_ITEMS: readonly MagicSidebarItem[] = [
  { id: 'home', label: 'Home', icon: 'home', active: true },
  { id: 'analytics', label: 'Analytics', icon: 'analytics', badgeCount: 4 },
  { id: 'locked', label: 'Locked', icon: 'lock', disabled: true },
];

const NESTED_GROUPS: readonly MagicSidebarGroup[] = [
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
        children: [{ id: 'active', label: 'Active Sprints', icon: 'bolt' }],
      },
    ],
  },
  {
    id: 'support',
    title: 'Support',
    icon: 'help',
    collapsible: false,
    items: [{ id: 'docs', label: 'Documentation', icon: 'menu_book' }],
  },
];

describe('MagicSidebarComponent (ng-mat)', () => {
  it('renders header, flat items, footer, and emits itemSelected for enabled items only', () => {
    TestBed.configureTestingModule({ imports: [MagicSidebarComponent] });
    const fixture = TestBed.createComponent(MagicSidebarComponent);
    const selectSpy = vi.fn();

    fixture.componentRef.setInput('testId', 'app-sidebar');
    fixture.componentRef.setInput('headerTitle', 'mono-magic');
    fixture.componentRef.setInput('headerSubtitle', 'Design System');
    fixture.componentRef.setInput('headerLogo', 'auto_awesome');
    fixture.componentRef.setInput('footerContent', 'v2.0.0');
    fixture.componentRef.setInput('items', FLAT_ITEMS);
    fixture.componentInstance.itemSelected.subscribe(selectSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="app-sidebar"]')).toBeTruthy();
    expect(el.textContent).toContain('mono-magic');
    expect(el.textContent).toContain('Design System');
    expect(el.textContent).toContain('v2.0.0');

    const analyticsBtn = el.querySelector<HTMLButtonElement>(
      'magic-list-item[aria-label="Analytics"] button, [aria-label="Analytics"]',
    );
    expect(analyticsBtn).toBeTruthy();
    analyticsBtn?.click();
    expect(selectSpy).toHaveBeenCalledWith(FLAT_ITEMS[1]);

    const lockedBtn = el.querySelector<HTMLButtonElement>(
      'magic-list-item[aria-label="Locked"] button, [aria-label="Locked"]',
    );
    lockedBtn?.click();
    expect(selectSpy).toHaveBeenCalledTimes(1);
  });

  it('prefers activeItemId over item.active when activeItemId is defined', () => {
    TestBed.configureTestingModule({ imports: [MagicSidebarComponent] });
    const fixture = TestBed.createComponent(MagicSidebarComponent);

    fixture.componentRef.setInput('items', FLAT_ITEMS);
    fixture.componentRef.setInput('activeItemId', 'analytics');
    fixture.detectChanges();

    expect(fixture.componentInstance.isItemActive(FLAT_ITEMS[0])).toBe(false);
    expect(fixture.componentInstance.isItemActive(FLAT_ITEMS[1])).toBe(true);
  });

  it('guards against cyclic and overly deep nested children without infinite recursion', () => {
    TestBed.configureTestingModule({ imports: [MagicSidebarComponent] });
    const fixture = TestBed.createComponent(MagicSidebarComponent);

    const cyclicChildren: MagicSidebarItem[] = [];
    const cyclic: MagicSidebarItem = {
      id: 'root',
      label: 'Root',
      children: cyclicChildren,
    };
    const deepChild: MagicSidebarItem = {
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
                  children: [
                    { id: 'd5', label: 'Depth 5 (pruned)' },
                  ],
                },
              ],
            },
          ],
        },
        cyclic,
      ],
    };
    cyclicChildren.push(deepChild);

    fixture.componentRef.setInput('items', [cyclic]);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Root');
    expect(text).toContain('Depth 4');
    expect(text).not.toContain('Depth 5 (pruned)');
  });

  it('toggles collapsed mini-rail state and renders tooltips with collapsedWidth', () => {
    TestBed.configureTestingModule({ imports: [MagicSidebarComponent] });
    const fixture = TestBed.createComponent(MagicSidebarComponent);
    const collapseSpy = vi.fn();

    fixture.componentRef.setInput('variant', 'mini');
    fixture.componentRef.setInput('showCollapseToggle', true);
    fixture.componentRef.setInput('width', 280);
    fixture.componentRef.setInput('collapsedWidth', 68);
    fixture.componentRef.setInput('items', FLAT_ITEMS);
    fixture.componentRef.setInput('groups', NESTED_GROUPS);
    fixture.componentInstance.collapsedChange.subscribe(collapseSpy);
    fixture.detectChanges();

    const toggleBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Collapse sidebar"]',
    ) as HTMLButtonElement | null;
    expect(toggleBtn).toBeTruthy();
    toggleBtn?.click();
    fixture.detectChanges();

    expect(collapseSpy).toHaveBeenCalledWith(true);
    expect(fixture.componentInstance.isCollapsed()).toBe(true);
    const drawer = fixture.nativeElement.querySelector(
      '.magic-sidebar__drawer',
    ) as HTMLElement;
    expect(drawer.style.width).toBe('68px');
    expect(fixture.nativeElement.querySelector('magic-tool-tip')).toBeTruthy();
  });

  it('renders modal variant inline when disablePortal is true and emits openChange(false) on backdrop or close click', () => {
    TestBed.configureTestingModule({ imports: [MagicSidebarComponent] });
    const fixture = TestBed.createComponent(MagicSidebarComponent);
    const openSpy = vi.fn();

    fixture.componentRef.setInput('variant', 'modal');
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('disablePortal', true);
    fixture.componentRef.setInput('position', 'right');
    fixture.componentRef.setInput('headerTitle', 'Drawer');
    fixture.componentRef.setInput('items', FLAT_ITEMS);
    fixture.componentInstance.openChange.subscribe(openSpy);
    fixture.detectChanges();

    const container = fixture.nativeElement.querySelector(
      '.magic-sidebar__container--inline',
    );
    expect(container).toBeTruthy();

    const backdrop = fixture.nativeElement.querySelector(
      '[data-testid="magic-sidebar-backdrop"]',
    ) as HTMLElement | null;
    backdrop?.click();
    expect(openSpy).toHaveBeenCalledWith(false);

    const closeBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Close sidebar"]',
    ) as HTMLButtonElement | null;
    closeBtn?.click();
    expect(openSpy).toHaveBeenCalledTimes(2);
  });

  it('renders collapsible and static groups and emits expandedGroupsChange', () => {
    TestBed.configureTestingModule({ imports: [MagicSidebarComponent] });
    const fixture = TestBed.createComponent(MagicSidebarComponent);
    const expandedSpy = vi.fn();

    fixture.componentRef.setInput('groups', NESTED_GROUPS);
    fixture.componentInstance.expandedGroupsChange.subscribe(expandedSpy);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Workspace');
    expect(el.textContent).toContain('Active Sprints');
    expect(el.textContent).toContain('Documentation');

    const panelHeader = el.querySelector<HTMLElement>('mat-expansion-panel-header');
    panelHeader?.click();
    fixture.detectChanges();

    expect(expandedSpy).toHaveBeenCalledWith([]);
  });

  it('respects disabled and loading states', () => {
    TestBed.configureTestingModule({ imports: [MagicSidebarComponent] });
    const fixture = TestBed.createComponent(MagicSidebarComponent);
    const collapseSpy = vi.fn();

    fixture.componentRef.setInput('testId', 'disabled-sidebar');
    fixture.componentRef.setInput('showCollapseToggle', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('items', FLAT_ITEMS);
    fixture.componentInstance.collapsedChange.subscribe(collapseSpy);
    fixture.detectChanges();

    const drawer = fixture.nativeElement.querySelector(
      '[data-testid="disabled-sidebar"]',
    );
    expect(drawer?.getAttribute('aria-disabled')).toBe('true');
    expect(drawer?.getAttribute('aria-busy')).toBe('true');
    expect(
      fixture.nativeElement.querySelector('magic-progress-indicator'),
    ).toBeTruthy();

    const el: HTMLElement = fixture.nativeElement;
    const toggleBtn = el.querySelector<HTMLButtonElement>(
      'button[aria-label="Collapse sidebar"]',
    );
    expect(toggleBtn?.disabled).toBe(true);
    toggleBtn?.click();
    expect(collapseSpy).not.toHaveBeenCalled();
  });
});
