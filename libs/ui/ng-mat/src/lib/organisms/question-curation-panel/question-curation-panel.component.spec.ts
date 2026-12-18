import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type {
  ChipItem,
  MagicCurationQuestion,
} from '@mono-magic/atomic-design-interfaces';
import { MagicQuestionCurationPanelComponent } from './question-curation-panel.component';

const QUESTIONS: readonly MagicCurationQuestion[] = [
  {
    id: 'q1',
    keyword: 'event horizon',
    prompt: 'What is an event horizon?',
    referenceAnswer: 'The boundary beyond which nothing escapes.',
    approved: true,
  },
  { id: 'q2', keyword: 'accretion disk', prompt: 'What is an accretion disk?', approved: false },
  { id: 'q3', keyword: 'quasar', prompt: 'Describe a quasar.', approved: false },
];

type Internals = {
  handleFilterChip(event: { chip: ChipItem; selected: boolean }): void;
  handleSearch(query: string): void;
  toggleApproval(question: MagicCurationQuestion, approved: boolean): void;
  startEdit(question: MagicCurationQuestion): void;
  updateDraft(event: Event): void;
  cancelEdit(): void;
  saveEdit(): void;
};

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({
    imports: [MagicQuestionCurationPanelComponent],
  });
  const fixture = TestBed.createComponent(MagicQuestionCurationPanelComponent);
  fixture.componentRef.setInput('questions', QUESTIONS);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const button = (testId: string) =>
    host.querySelector<HTMLButtonElement>(`[data-testid="${testId}"] button`) ??
    host.querySelector<HTMLButtonElement>(`button[data-testid="${testId}"]`);
  const typeDraft = (value: string) => {
    const el = host.querySelector<HTMLTextAreaElement>('[data-testid="question-curation-draft"]');
    if (!el) throw new Error('draft textarea missing');
    el.value = value;
    el.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  return {
    fixture,
    component,
    host,
    button,
    typeDraft,
    internals: component as unknown as Internals,
  };
}

describe('MagicQuestionCurationPanelComponent (ng-mat)', () => {
  it('renders questions, reference answers, counts and filter chips', () => {
    const { host, component } = setup({ title: 'Written questions', testId: 'panel' });
    expect(component.visibleQuestions()).toHaveLength(3);
    expect(component.approvedCount()).toBe(1);
    expect(host.textContent).toContain('1 of 3 approved');
    expect(host.textContent).toContain('Reference:');
    const chips = host.querySelector('[data-testid="question-curation-filters"]')?.textContent ?? '';
    expect(chips).toContain('All (3)');
    expect(chips).toContain('Pending (2)');
    expect(chips).toContain('Approved (1)');
    expect(host.querySelector('[data-testid="panel"]')).not.toBeNull();
  });

  it('filters by approval uncontrolled and respects a controlled filter', () => {
    const { fixture, component, internals } = setup();
    const filterSpy = vi.fn();
    component.filterChange.subscribe(filterSpy);

    internals.handleFilterChip({ chip: { id: 'pending', label: '' }, selected: true });
    fixture.detectChanges();
    expect(filterSpy).toHaveBeenLastCalledWith('pending');
    expect(component.visibleQuestions().map((q) => q.id)).toEqual(['q2', 'q3']);

    internals.handleFilterChip({ chip: { id: 'pending', label: '' }, selected: false });
    expect(component.currentFilter()).toBe('all');

    fixture.componentRef.setInput('filter', 'approved');
    fixture.detectChanges();
    internals.handleFilterChip({ chip: { id: 'pending', label: '' }, selected: true });
    expect(component.visibleQuestions().map((q) => q.id)).toEqual(['q1']);
  });

  it('searches keyword and prompt and shows the no-match message', () => {
    const { fixture, component, internals, host } = setup();
    const searchSpy = vi.fn();
    component.searchChange.subscribe(searchSpy);

    internals.handleSearch('QUASAR');
    fixture.detectChanges();
    expect(searchSpy).toHaveBeenCalledWith('QUASAR');
    expect(component.visibleQuestions().map((q) => q.id)).toEqual(['q3']);

    internals.handleSearch('accretion disk?');
    expect(component.visibleQuestions().map((q) => q.id)).toEqual(['q2']);

    internals.handleSearch('nothing');
    fixture.detectChanges();
    expect(host.textContent).toContain('No questions match.');
  });

  it('emits approval changes unless disabled or saving', () => {
    const { fixture, component, internals } = setup({ savingIds: ['q3'] });
    const approvalSpy = vi.fn();
    component.approvalChange.subscribe(approvalSpy);

    internals.toggleApproval(QUESTIONS[1], true);
    internals.toggleApproval(QUESTIONS[2], true);
    expect(approvalSpy.mock.calls).toEqual([[{ questionId: 'q2', approved: true }]]);
    expect(component.isSaving('q3')).toBe(true);

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.toggleApproval(QUESTIONS[1], false);
    expect(approvalSpy).toHaveBeenCalledTimes(1);
  });

  it('edits a prompt in place, validates the draft and saves the trimmed text', () => {
    const { fixture, component, button, typeDraft } = setup({ maxPromptLength: 40 });
    const saveSpy = vi.fn();
    component.promptSave.subscribe(saveSpy);

    button('question-edit-q2')?.click();
    fixture.detectChanges();
    expect(component.editingId()).toBe('q2');
    expect(component.canSave()).toBe(false);

    typeDraft('   ');
    expect(component.canSave()).toBe(false);
    typeDraft('x'.repeat(41));
    expect(component.canSave()).toBe(false);
    typeDraft('  Define an accretion disk.  ');
    expect(component.canSave()).toBe(true);

    button('question-save-q2')?.click();
    fixture.detectChanges();
    expect(saveSpy).toHaveBeenCalledWith({ questionId: 'q2', prompt: 'Define an accretion disk.' });
    expect(component.editingId()).toBeUndefined();
  });

  it('cancels an edit and ignores saves without a valid draft', () => {
    const { fixture, component, internals, button } = setup({ savingIds: ['q1'] });
    const saveSpy = vi.fn();
    component.promptSave.subscribe(saveSpy);

    internals.saveEdit();
    internals.startEdit(QUESTIONS[0]);
    expect(component.editingId()).toBeUndefined();

    internals.startEdit(QUESTIONS[1]);
    fixture.detectChanges();
    internals.saveEdit();
    button('question-cancel-q2')?.click();
    fixture.detectChanges();
    expect(component.editingId()).toBeUndefined();
    expect(component.draft()).toBe('');
    expect(saveSpy).not.toHaveBeenCalled();

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.startEdit(QUESTIONS[1]);
    internals.handleFilterChip({ chip: { id: 'approved', label: '' }, selected: true });
    expect(component.editingId()).toBeUndefined();
    expect(component.currentFilter()).toBe('all');
  });

  it('shows empty and loading states and host classes', () => {
    const { fixture, host } = setup({
      questions: [],
      emptyMessage: 'Nothing generated',
      size: 'xl',
      color: 'secondary',
      elevated: true,
      searchable: false,
    });
    expect(host.textContent).toContain('Nothing generated');
    expect(host.querySelector('[data-testid="question-curation-search"]')).toBeNull();
    expect(host.className).toContain('magic-question-curation-panel--size-xl');

    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(host.textContent).not.toContain('Nothing generated');
    expect(host.className).toContain('magic-question-curation-panel--loading');
    expect(host.className).toContain('magic-question-curation-panel--disabled');
  });
});
