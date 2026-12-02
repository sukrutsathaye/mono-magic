import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { MagicCurationWorkspaceTemplateComponent } from './curation-workspace.component';

const KEYWORDS = {
  keywords: [
    { id: 'k1', term: 'event horizon', decision: 'approved' as const },
    { id: 'k2', term: 'accretion disk' },
    { id: 'k3', term: 'quasar' },
  ],
};
const QUESTIONS = {
  questions: [
    { id: 'q1', keyword: 'event horizon', prompt: 'What is an event horizon?', approved: false },
    { id: 'q2', keyword: 'quasar', prompt: 'Describe a quasar.', approved: true },
  ],
};

async function render(fixture: { detectChanges(): void; whenStable(): Promise<unknown> }) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [MagicCurationWorkspaceTemplateComponent] });
  const fixture = TestBed.createComponent(MagicCurationWorkspaceTemplateComponent);
  fixture.componentRef.setInput('topicTitle', 'Black Hole');
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  await render(fixture);
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const query = (name: string) => fixture.debugElement.query((el) => el.name === name);
  const internals = component as unknown as { handleTabChange(id: string): void };
  return { fixture, component, host, query, internals };
}

describe('MagicCurationWorkspaceTemplateComponent (ng-mat)', () => {
  it('shows tabs for the provided organisms with pending badges', async () => {
    const { host, component } = await setup({
      testId: 'workspace',
      subtitle: 'Wikipedia · needs review',
      keywords: KEYWORDS,
      questions: QUESTIONS,
    });
    expect(host.querySelector('[data-testid="workspace"]')).not.toBeNull();
    expect(host.querySelector('h1')?.textContent).toContain('Black Hole');
    expect(host.textContent).toContain('Wikipedia · needs review');
    expect(component.tabs()).toEqual(['keywords', 'questions']);
    expect(component.currentTab()).toBe('keywords');
    expect(component.pendingKeywordCount()).toBe(2);
    expect(component.pendingQuestionCount()).toBe(1);
    expect(host.textContent).toContain('Keywords');
    expect(host.textContent).toContain('accretion disk');
    expect(host.className).toContain('magic-curation-workspace-template--tab-keywords');
  });

  it('switches tabs uncontrolled and ignores unknown or current tabs', async () => {
    const { fixture, host, component, internals } = await setup({ keywords: KEYWORDS, questions: QUESTIONS });
    const spy = vi.fn();
    component.tabChange.subscribe(spy);
    internals.handleTabChange('keywords');
    internals.handleTabChange('ingestion');
    internals.handleTabChange('questions');
    await render(fixture);
    expect(spy.mock.calls).toEqual([['questions']]);
    expect(component.currentTab()).toBe('questions');
    expect(host.textContent).toContain('Describe a quasar.');
  });

  it('respects controlled, default and explicit tabs', async () => {
    const { fixture, component, internals } = await setup({ activeTab: 'ingestion', defaultTab: 'questions' });
    expect(component.tabs()).toEqual(['keywords', 'questions', 'ingestion']);
    expect(component.currentTab()).toBe('ingestion');
    internals.handleTabChange('keywords');
    expect(component.currentTab()).toBe('ingestion');

    fixture.componentRef.setInput('activeTab', undefined);
    fixture.detectChanges();
    expect(component.currentTab()).toBe('questions');

    fixture.componentRef.setInput('availableTabs', ['ingestion']);
    fixture.detectChanges();
    expect(component.currentTab()).toBe('ingestion');
    fixture.componentRef.setInput('availableTabs', []);
    fixture.componentRef.setInput('ingestion', {});
    fixture.detectChanges();
    expect(component.tabs()).toEqual(['ingestion']);
  });

  it('re-emits back and keyword deck events', async () => {
    const { component, query } = await setup({ keywords: KEYWORDS });
    const spies = { back: vi.fn(), decision: vi.fn(), index: vi.fn(), finish: vi.fn() };
    component.back.subscribe(spies.back);
    component.keywordDecision.subscribe(spies.decision);
    component.keywordIndexChange.subscribe(spies.index);
    component.keywordFinished.subscribe(spies.finish);
    query('magic-button').triggerEventHandler('clicked', undefined);
    const deck = query('magic-keyword-curation-deck');
    deck.triggerEventHandler('decision', { keywordId: 'k2', decision: 'rejected' });
    deck.triggerEventHandler('indexChange', 2);
    deck.triggerEventHandler('finished', undefined);
    expect(spies.back).toHaveBeenCalledTimes(1);
    expect(spies.decision).toHaveBeenCalledWith({ keywordId: 'k2', decision: 'rejected' });
    expect(spies.index).toHaveBeenCalledWith(2);
    expect(spies.finish).toHaveBeenCalledTimes(1);
  });

  it('re-emits question panel events', async () => {
    const { component, query } = await setup({ questions: QUESTIONS });
    const spies = { approve: vi.fn(), save: vi.fn(), filter: vi.fn(), search: vi.fn() };
    component.questionApprovalChange.subscribe(spies.approve);
    component.questionPromptSave.subscribe(spies.save);
    component.questionFilterChange.subscribe(spies.filter);
    component.questionSearchChange.subscribe(spies.search);
    const panel = query('magic-question-curation-panel');
    panel.triggerEventHandler('approvalChange', { questionId: 'q1', approved: true });
    panel.triggerEventHandler('promptSave', { questionId: 'q1', prompt: 'Why?' });
    panel.triggerEventHandler('filterChange', 'pending');
    panel.triggerEventHandler('searchChange', 'quasar');
    expect(spies.approve).toHaveBeenCalledWith({ questionId: 'q1', approved: true });
    expect(spies.save).toHaveBeenCalledWith({ questionId: 'q1', prompt: 'Why?' });
    expect(spies.filter).toHaveBeenCalledWith('pending');
    expect(spies.search).toHaveBeenCalledWith('quasar');
    expect(component.pendingKeywordCount()).toBe(0);
  });

  it('re-emits ingestion panel events', async () => {
    const { component, query } = await setup({ ingestion: { llmAvailable: true } });
    const spies = { values: vi.fn(), submit: vi.fn(), reset: vi.fn() };
    component.ingestionValuesChange.subscribe(spies.values);
    component.ingestionSubmitted.subscribe(spies.submit);
    component.ingestionReset.subscribe(spies.reset);
    const values = { title: 'Black Hole', source: 'wikipedia', query: 'Black hole' };
    const panel = query('magic-topic-ingestion-panel');
    panel.triggerEventHandler('valuesChange', values);
    panel.triggerEventHandler('submitted', values);
    panel.triggerEventHandler('resetRequested', undefined);
    expect(spies.values).toHaveBeenCalledWith(values);
    expect(spies.submit).toHaveBeenCalledWith(values);
    expect(spies.reset).toHaveBeenCalledTimes(1);
  });
});
