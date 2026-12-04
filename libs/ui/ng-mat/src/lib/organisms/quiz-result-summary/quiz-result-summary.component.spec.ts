import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { ChipItem, MagicQuizResultItem } from '@mono-magic/atomic-design-interfaces';
import { MagicQuizResultSummaryComponent } from './quiz-result-summary.component';

const ITEMS: readonly MagicQuizResultItem[] = [
  { id: 'q1', prompt: 'What is an event horizon?', isCorrect: true, userAnswer: 'A boundary', expectedAnswer: 'A boundary' },
  {
    id: 'q2',
    prompt: 'Define accretion disk.',
    isCorrect: false,
    userAnswer: 'A ring of planets',
    expectedAnswer: 'Infalling matter forming a disk',
    similarity: 0.42,
    band: 'likely-wrong',
    explanation: 'Mention infalling matter.',
    sourceParagraphIndex: 11,
  },
  { id: 'q3', prompt: 'Who solved the field equations?', isCorrect: false, similarity: 1.4 },
];

type Internals = {
  handleFilterChip(event: { chip: ChipItem; selected: boolean }): void;
  handleRetry(): void;
  handleContinue(): void;
  handleReviewSource(item: MagicQuizResultItem): void;
};

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [MagicQuizResultSummaryComponent] });
  const fixture = TestBed.createComponent(MagicQuizResultSummaryComponent);
  fixture.componentRef.setInput('correctCount', 1);
  fixture.componentRef.setInput('totalCount', 3);
  fixture.componentRef.setInput('items', ITEMS);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const button = (testId: string) =>
    host.querySelector<HTMLButtonElement>(`[data-testid="${testId}"] button`) ??
    host.querySelector<HTMLButtonElement>(`button[data-testid="${testId}"]`);
  return { fixture, component, host, button, internals: component as unknown as Internals };
}

describe('MagicQuizResultSummaryComponent (ng-mat)', () => {
  it('renders the score, verdict and review with MCQ answers', () => {
    const { host, component } = setup({ title: 'Chapter 1', testId: 'result' });
    expect(host.querySelector('[data-testid="result"]')).not.toBeNull();
    expect(component.scorePercent()).toBe(33);
    expect(component.passed()).toBe(false);
    expect(host.textContent).toContain('1 of 3 correct');
    expect(host.textContent).toContain('Keep practising');
    expect(host.textContent).toContain('Pass mark 60%');
    const filters = host.querySelector('[data-testid="quiz-result-filters"]')?.textContent ?? '';
    expect(filters).toContain('All (3)');
    expect(filters).toContain('Missed (2)');
    expect(filters).toContain('Correct (1)');
    const first = host.querySelector('[data-result-id="q1"]')?.textContent ?? '';
    expect(first).toContain('Your answer:');
    expect(first).not.toContain('Expected:');
    expect(host.querySelector('[data-result-id="q2"]')?.textContent).toContain('Expected:');
    expect(host.textContent).not.toContain('% similar');
    expect(host.className).toContain('magic-quiz-result-summary--failed');
  });

  it('shows similarity, band and explanation for subjective results', () => {
    const { host, component } = setup({ kind: 'subjective', correctCount: 2, passPercent: 50 });
    expect(component.passed()).toBe(true);
    expect(host.textContent).toContain('Passed');
    const second = host.querySelector('[data-result-id="q2"]')?.textContent ?? '';
    expect(second).toContain('42% similar');
    expect(second).toContain('Needs work');
    expect(second).toContain('Mention infalling matter.');
    expect(host.querySelector('[data-result-id="q1"]')?.textContent).toContain('Expected:');
    expect(component.similarityPercent(ITEMS[2])).toBe(100);
    expect(component.similarityPercent(ITEMS[0])).toBeUndefined();
    expect(component.bandColor(ITEMS[0])).toBe('success');
    expect(component.bandColor(ITEMS[2])).toBe('error');
    expect(component.bandLabel(ITEMS[0])).toBe('');
  });

  it('filters uncontrolled, respects a controlled filter and shows empty messages', () => {
    const { fixture, component, internals, host } = setup();
    const spy = vi.fn();
    component.filterChange.subscribe(spy);

    internals.handleFilterChip({ chip: { id: 'missed', label: '' }, selected: true });
    fixture.detectChanges();
    expect(spy).toHaveBeenLastCalledWith('missed');
    expect(component.visibleItems().map((i) => i.id)).toEqual(['q2', 'q3']);

    internals.handleFilterChip({ chip: { id: 'correct', label: '' }, selected: true });
    expect(component.visibleItems().map((i) => i.id)).toEqual(['q1']);
    internals.handleFilterChip({ chip: { id: 'correct', label: '' }, selected: false });
    expect(component.currentFilter()).toBe('all');

    fixture.componentRef.setInput('items', [ITEMS[0]]);
    fixture.componentRef.setInput('filter', 'missed');
    fixture.detectChanges();
    internals.handleFilterChip({ chip: { id: 'all', label: '' }, selected: true });
    fixture.detectChanges();
    expect(component.currentFilter()).toBe('missed');
    expect(host.textContent).toContain('Nothing missed. Well done!');

    fixture.componentRef.setInput('items', [ITEMS[1]]);
    fixture.componentRef.setInput('filter', 'correct');
    fixture.detectChanges();
    expect(host.textContent).toContain('No questions here.');
  });

  it('links missed items with a source paragraph back to it', () => {
    const { fixture, component, host, button, internals } = setup({ reviewSourceLabel: 'Reread' });
    const reviewed = vi.fn();
    component.reviewSource.subscribe(reviewed);
    expect(host.querySelector('[data-testid="quiz-result-source-q1"]')).toBeNull();
    expect(host.querySelector('[data-testid="quiz-result-source-q3"]')).toBeNull();
    const link = button('quiz-result-source-q2');
    expect(link?.textContent).toContain('Reread 12');
    link?.click();
    expect(reviewed).toHaveBeenCalledWith(ITEMS[1]);

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.handleReviewSource(ITEMS[1]);
    expect(reviewed).toHaveBeenCalledTimes(1);
  });

  it('emits retry and continue unless disabled or loading', () => {
    const { fixture, component, button, internals } = setup({ retryLabel: 'Retry', continueLabel: 'Next chapter' });
    const retry = vi.fn();
    const continued = vi.fn();
    component.retry.subscribe(retry);
    component.continued.subscribe(continued);

    button('quiz-result-retry')?.click();
    button('quiz-result-continue')?.click();
    expect(retry).toHaveBeenCalledTimes(1);
    expect(continued).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    internals.handleRetry();
    internals.handleContinue();
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.handleRetry();
    internals.handleContinue();
    internals.handleFilterChip({ chip: { id: 'missed', label: '' }, selected: true });
    expect(retry).toHaveBeenCalledTimes(1);
    expect(continued).toHaveBeenCalledTimes(1);
    expect(component.currentFilter()).toBe('all');
  });

  it('handles empty quizzes, hidden actions, clamping and host classes', () => {
    const { fixture, host, component } = setup({
      items: [],
      totalCount: 0,
      showRetry: false,
      showContinue: false,
      size: 'lg',
      color: 'secondary',
      loading: true,
    });
    expect(component.scorePercent()).toBe(0);
    expect(component.passed()).toBe(false);
    expect(host.querySelector('[data-testid="quiz-result-filters"]')).toBeNull();
    expect(host.querySelector('[data-testid="quiz-result-retry"]')).toBeNull();
    expect(host.className).toContain('magic-quiz-result-summary--size-lg');
    expect(host.className).toContain('magic-quiz-result-summary--loading');

    fixture.componentRef.setInput('totalCount', 4);
    fixture.componentRef.setInput('correctCount', 9);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(component.scorePercent()).toBe(100);
    expect(host.className).toContain('magic-quiz-result-summary--disabled');
  });
});
