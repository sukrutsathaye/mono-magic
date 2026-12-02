import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type {
  MagicTopicCardAction,
  MagicTopicCardItem,
} from '@mono-magic/atomic-design-interfaces';
import {
  DEFAULT_TOPIC_CARD_ACTIONS,
  MagicTopicCatalogGridComponent,
} from './topic-catalog-grid.component';

const TOPICS: readonly MagicTopicCardItem[] = [
  {
    id: 'black-hole',
    title: 'Black Hole',
    summary: 'Gravity so strong that nothing escapes.',
    sourceLabel: 'Wikipedia',
    updatedLabel: '2 days ago',
    paragraphCount: 128,
    keywordCount: 85,
    approvedKeywordCount: 80,
    status: 'ready',
    progressPercent: 42.4,
    tags: ['astrophysics'],
  },
  {
    id: 'proton',
    title: 'Proton',
    paragraphCount: 57,
    chapterCount: 7,
    keywordCount: 57,
    status: 'needs-review',
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis',
    paragraphCount: 0,
    status: 'ingesting',
    progressPercent: 140,
  },
  { id: 'dna', title: 'DNA', paragraphCount: 12, status: 'failed', disabled: true },
];

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({
    imports: [MagicTopicCatalogGridComponent],
  });
  const fixture = TestBed.createComponent(MagicTopicCatalogGridComponent);
  fixture.componentRef.setInput('topics', TOPICS);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const query = <T extends Element = HTMLElement>(selector: string) =>
    host.querySelector<T & Element>(selector);
  const button = (testId: string) =>
    query<HTMLButtonElement>(`[data-testid="${testId}"] button`) ??
    query<HTMLButtonElement>(`button[data-testid="${testId}"]`);
  return { fixture, host, query, button, component: fixture.componentInstance };
}

describe('MagicTopicCatalogGridComponent (ng-mat)', () => {
  it('renders every topic card with title, meta, stats and status', () => {
    const { host, component } = setup({ title: 'Topics', subtitle: 'Study' });

    expect(component.filteredTopics()).toHaveLength(4);
    expect(host.querySelector('h2')?.textContent).toContain('Topics');
    expect(host.textContent).toContain('Study');
    const card = host.querySelector('[data-topic-id="black-hole"]');
    expect(card?.textContent).toContain('Wikipedia');
    expect(card?.textContent).toContain('2 days ago');
    expect(card?.textContent).toContain('13');
    expect(card?.textContent).toContain('Read 42%');
    expect(
      host.querySelector('[data-testid="topic-status-proton"]')?.textContent,
    ).toContain('Needs review');
    expect(
      host.querySelector('[data-topic-id="proton"]')?.textContent,
    ).toContain('7');
    expect(
      host.querySelector('[data-topic-id="photosynthesis"]')?.textContent,
    ).toContain('Ingestion 100%');
  });

  it('hides curation counts, status filter and curate action from students', () => {
    const { host, component } = setup();

    expect(component.isCurator()).toBe(false);
    expect(component.statusFilterVisible()).toBe(false);
    expect(component.visibleActions().map((a) => a.id)).toEqual(['read']);
    expect(host.querySelector('[data-testid="topic-keywords-black-hole"]')).toBeNull();
    expect(host.querySelector('[data-testid="topic-catalog-filters"]')).toBeNull();
  });

  it('shows curation counts, filters and curate action to teachers', () => {
    const { host, component } = setup({ role: 'teacher' });

    expect(component.visibleActions()).toEqual(DEFAULT_TOPIC_CARD_ACTIONS);
    expect(
      host.querySelector('[data-testid="topic-keywords-black-hole"]')?.textContent,
    ).toContain('80 / 85');
    expect(
      host.querySelector('[data-testid="topic-keywords-proton"]')?.textContent,
    ).toContain('0 / 57');
    expect(host.querySelector('[data-testid="topic-catalog-filters"]')).not.toBeNull();
  });

  it('filters by search query across title, summary and tags', () => {
    const { fixture, component, host } = setup();
    const searchSpy = vi.fn();
    component.searchChange.subscribe(searchSpy);

    fixture.componentRef.setInput('searchQuery', 'ASTRO');
    fixture.detectChanges();
    expect(component.filteredTopics().map((t) => t.id)).toEqual(['black-hole']);

    fixture.componentRef.setInput('searchQuery', 'nothing escapes');
    fixture.detectChanges();
    expect(component.filteredTopics().map((t) => t.id)).toEqual(['black-hole']);

    fixture.componentRef.setInput('searchQuery', 'zzz');
    fixture.detectChanges();
    expect(host.textContent).toContain('No topics match your search.');

    (component as unknown as { handleSearchChange(q: string): void }).handleSearchChange('pro');
    fixture.detectChanges();
    expect(searchSpy).toHaveBeenCalledWith('pro');
    expect(component.searchQuery()).toBe('pro');
    expect(component.filteredTopics().map((t) => t.id)).toEqual(['proton']);
  });

  it('filters by status uncontrolled and respects a controlled statusFilter', () => {
    const { fixture, component } = setup({ role: 'admin' });
    const filterSpy = vi.fn();
    component.statusFilterChange.subscribe(filterSpy);
    const change = (component as unknown as {
      handleFilterChipChanged(e: { chip: { id: string; label: string }; selected: boolean }): void;
    }).handleFilterChipChanged.bind(component);

    change({ chip: { id: 'needs-review', label: '' }, selected: true });
    fixture.detectChanges();
    expect(filterSpy).toHaveBeenLastCalledWith('needs-review');
    expect(component.filteredTopics().map((t) => t.id)).toEqual(['proton']);

    change({ chip: { id: 'needs-review', label: '' }, selected: false });
    expect(filterSpy).toHaveBeenLastCalledWith('all');
    expect(component.filteredTopics()).toHaveLength(4);

    fixture.componentRef.setInput('statusFilter', 'failed');
    fixture.detectChanges();
    change({ chip: { id: 'ready', label: '' }, selected: true });
    expect(component.currentFilter()).toBe('failed');
    expect(component.filteredTopics().map((t) => t.id)).toEqual(['dna']);
  });

  it('labels the filter chips with per-status counts', () => {
    const { host } = setup({ role: 'teacher' });
    const text = host.querySelector('[data-testid="topic-catalog-filters"]')?.textContent ?? '';
    expect(text).toContain('All (4)');
    expect(text).toContain('Ready (1)');
    expect(text).toContain('Needs review (1)');
  });

  it('emits actionClick only for enabled actions', () => {
    const { fixture, component, button } = setup({ role: 'teacher' });
    const actionSpy = vi.fn();
    component.actionClick.subscribe(actionSpy);

    button('topic-action-read-black-hole')?.click();
    expect(actionSpy).toHaveBeenCalledWith({
      topic: TOPICS[0],
      action: DEFAULT_TOPIC_CARD_ACTIONS[0],
    });

    expect(component.isActionDisabled(TOPICS[1], DEFAULT_TOPIC_CARD_ACTIONS[0])).toBe(true);
    expect(component.isActionDisabled(TOPICS[1], DEFAULT_TOPIC_CARD_ACTIONS[1])).toBe(false);
    expect(component.isActionDisabled(TOPICS[3], DEFAULT_TOPIC_CARD_ACTIONS[0])).toBe(true);

    actionSpy.mockClear();
    (component as unknown as {
      handleAction(t: MagicTopicCardItem, a: MagicTopicCardAction): void;
    }).handleAction(TOPICS[2], DEFAULT_TOPIC_CARD_ACTIONS[0]);
    expect(actionSpy).not.toHaveBeenCalled();

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(component.isActionDisabled(TOPICS[0], DEFAULT_TOPIC_CARD_ACTIONS[0])).toBe(true);
  });

  it('supports custom actions with role and status rules and explicit variants', () => {
    const quiz: MagicTopicCardAction = {
      id: 'quiz',
      label: 'Quiz',
      roles: ['student'],
      variant: 'tonal',
      color: 'secondary',
    };
    const { component, host } = setup({ actions: [quiz] });
    expect(component.visibleActions()).toEqual([quiz]);
    expect(host.querySelector('[data-testid="topic-action-quiz-black-hole"]')).not.toBeNull();
  });

  it('shows the empty message, loading bar and host state classes', () => {
    const { fixture, host } = setup({
      topics: [],
      emptyMessage: 'Nothing here',
      size: 'lg',
      color: 'tertiary',
      elevated: true,
      testId: 'catalog',
    });
    expect(host.textContent).toContain('Nothing here');
    expect(host.className).toContain('magic-topic-catalog-grid--size-lg');
    expect(host.className).toContain('magic-topic-catalog-grid--color-tertiary');
    expect(host.querySelector('[data-testid="catalog"]')).not.toBeNull();

    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(host.className).toContain('magic-topic-catalog-grid--loading');
    expect(host.className).toContain('magic-topic-catalog-grid--disabled');
    expect(host.querySelector('[data-testid="topic-catalog-loading"]')).not.toBeNull();
    expect(host.textContent).not.toContain('Nothing here');
  });

  it('ignores filter changes while disabled and hides the search when not searchable', () => {
    const { fixture, component, host } = setup({
      role: 'teacher',
      disabled: true,
      searchable: false,
      showStatusFilter: true,
    });
    const filterSpy = vi.fn();
    component.statusFilterChange.subscribe(filterSpy);
    (component as unknown as {
      handleFilterChipChanged(e: { chip: { id: string; label: string }; selected: boolean }): void;
    }).handleFilterChipChanged({ chip: { id: 'ready', label: '' }, selected: true });
    fixture.detectChanges();
    expect(filterSpy).not.toHaveBeenCalled();
    expect(host.querySelector('[data-testid="topic-catalog-search"]')).toBeNull();
  });
});
