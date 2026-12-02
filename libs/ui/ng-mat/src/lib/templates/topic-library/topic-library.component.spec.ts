import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicTopicCardItem } from '@mono-magic/atomic-design-interfaces';
import { MagicTopicLibraryTemplateComponent } from './topic-library.component';

const TOPICS: readonly MagicTopicCardItem[] = [
  { id: 't1', title: 'Black Hole', paragraphCount: 40, status: 'ready' },
  { id: 't2', title: 'Neutron Star', paragraphCount: 25, status: 'ingesting' },
];

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [MagicTopicLibraryTemplateComponent] });
  const fixture = TestBed.createComponent(MagicTopicLibraryTemplateComponent);
  fixture.componentRef.setInput('brandTitle', 'Reflective Learning');
  fixture.componentRef.setInput('catalog', { topics: TOPICS });
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const query = (name: string) => fixture.debugElement.query((el) => el.name === name);
  return { fixture, component, host, query };
}

describe('MagicTopicLibraryTemplateComponent (ng-mat)', () => {
  it('renders the navbar, heading, stats and catalog for a student', () => {
    const { host, component } = setup({
      testId: 'library',
      heading: 'Your topics',
      subheading: 'Pick up where you left off.',
      stats: [
        { id: 'ready', label: 'Ready', value: 1 },
        { id: 'read', label: 'Chapters read', value: '40%' },
      ],
      primaryActionLabel: 'Add topic',
    });
    expect(host.querySelector('[data-testid="library"]')).not.toBeNull();
    expect(host.textContent).toContain('Reflective Learning');
    expect(host.querySelector('h1')?.textContent).toContain('Your topics');
    expect(host.textContent).toContain('Pick up where you left off.');
    expect(host.querySelectorAll('.magic-topic-library-template__stat')).toHaveLength(2);
    expect(host.textContent).toContain('Black Hole');
    expect(component.primaryActionVisible()).toBe(false);
    expect(host.querySelector('[data-testid="topic-library-primary"]')).toBeNull();
    expect(host.className).toContain('magic-topic-library-template--role-student');
  });

  it('shows the primary action to teachers and emits it unless disabled', () => {
    const { fixture, host, component } = setup({ role: 'teacher', primaryActionLabel: 'Add topic' });
    const spy = vi.fn();
    component.primaryAction.subscribe(spy);
    expect(host.querySelector('[data-testid="topic-library-primary"]')).not.toBeNull();
    const button =
      host.querySelector<HTMLButtonElement>('[data-testid="topic-library-primary"] button') ??
      host.querySelector<HTMLButtonElement>('button[data-testid="topic-library-primary"]');
    button?.click();
    expect(spy).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('catalog', { topics: TOPICS, disabled: true });
    fixture.detectChanges();
    (component as unknown as { handlePrimaryAction(): void }).handlePrimaryAction();
    expect(spy).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('role', 'student');
    fixture.componentRef.setInput('catalog', { topics: TOPICS });
    fixture.detectChanges();
    (component as unknown as { handlePrimaryAction(): void }).handlePrimaryAction();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('re-emits navbar and catalog events', () => {
    const { component, query } = setup({ role: 'admin' });
    const spies = {
      nav: vi.fn(),
      menu: vi.fn(),
      search: vi.fn(),
      filter: vi.fn(),
      action: vi.fn(),
    };
    component.navigated.subscribe(spies.nav);
    component.userMenuSelect.subscribe(spies.menu);
    component.searchChange.subscribe(spies.search);
    component.statusFilterChange.subscribe(spies.filter);
    component.actionClicked.subscribe(spies.action);

    const navbar = query('magic-navbar');
    navbar.triggerEventHandler('navigated', { id: 'library', label: 'Library' });
    navbar.triggerEventHandler('userMenuSelect', { id: 'sign-out', label: 'Sign out' });
    const grid = query('magic-topic-catalog-grid');
    grid.triggerEventHandler('searchChange', 'hole');
    grid.triggerEventHandler('statusFilterChange', 'ready');
    grid.triggerEventHandler('actionClick', { topic: TOPICS[0], action: { id: 'read', label: 'Read' } });

    expect(spies.nav).toHaveBeenCalledWith({ id: 'library', label: 'Library' });
    expect(spies.menu).toHaveBeenCalledWith({ id: 'sign-out', label: 'Sign out' });
    expect(spies.search).toHaveBeenCalledWith('hole');
    expect(spies.filter).toHaveBeenCalledWith('ready');
    expect(spies.action).toHaveBeenCalledWith({ topic: TOPICS[0], action: { id: 'read', label: 'Read' } });
    expect(component.role()).toBe('admin');
  });

  it('forwards catalog props and falls back to defaults', () => {
    const { fixture, host } = setup({
      catalog: {
        topics: [],
        emptyMessage: 'Nothing here yet.',
        searchable: false,
        columns: 2,
        color: 'secondary',
      },
    });
    expect(host.textContent).toContain('Nothing here yet.');
    fixture.componentRef.setInput('catalog', { topics: TOPICS, loading: true });
    fixture.detectChanges();
    expect(host.textContent).toContain('Topics');
  });
});
