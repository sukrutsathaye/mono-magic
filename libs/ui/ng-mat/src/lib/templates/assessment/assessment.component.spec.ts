import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { MagicAssessmentTemplateComponent } from './assessment.component';

const MCQ = {
  questions: [
    { id: 'q1', prompt: 'What lies at the boundary of a black hole?', options: [{ id: 'a', label: 'The event horizon' }] },
  ],
};

function setup(inputs: Record<string, unknown>) {
  TestBed.configureTestingModule({ imports: [MagicAssessmentTemplateComponent] });
  const fixture = TestBed.createComponent(MagicAssessmentTemplateComponent);
  fixture.componentRef.setInput('topicTitle', 'Black Hole');
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const query = (name: string) => fixture.debugElement.query((el) => el.name === name);
  return { fixture, component, host, query };
}

describe('MagicAssessmentTemplateComponent (ng-mat)', () => {
  it('renders the header and the MCQ runner, re-emitting its events', () => {
    const { host, component, query } = setup({
      mode: 'mcq',
      mcq: MCQ,
      chapterLabel: 'Chapter 2 quiz',
      testId: 'assessment',
    });
    expect(host.querySelector('[data-testid="assessment"]')).not.toBeNull();
    expect(host.querySelector('h1')?.textContent).toContain('Black Hole');
    expect(host.textContent).toContain('Chapter 2 quiz');
    expect(host.textContent).toContain('What lies at the boundary of a black hole?');
    expect(component.regionLabel()).toBe('Black Hole quiz');
    expect(host.className).toContain('magic-assessment-template--mode-mcq');

    const spies = { answer: vi.fn(), question: vi.fn(), submit: vi.fn(), finish: vi.fn(), back: vi.fn() };
    component.mcqAnswerChange.subscribe(spies.answer);
    component.mcqQuestionChange.subscribe(spies.question);
    component.mcqSubmitted.subscribe(spies.submit);
    component.mcqFinished.subscribe(spies.finish);
    component.back.subscribe(spies.back);
    const runner = query('magic-mcq-quiz-runner');
    runner.triggerEventHandler('answerChange', { questionId: 'q1', optionId: 'a' });
    runner.triggerEventHandler('questionChange', 0);
    runner.triggerEventHandler('submitted', { q1: 'a' });
    runner.triggerEventHandler('finished', undefined);
    query('magic-button').triggerEventHandler('clicked', undefined);
    expect(spies.answer).toHaveBeenCalledWith({ questionId: 'q1', optionId: 'a' });
    expect(spies.question).toHaveBeenCalledWith(0);
    expect(spies.submit).toHaveBeenCalledWith({ q1: 'a' });
    expect(spies.finish).toHaveBeenCalledTimes(1);
    expect(spies.back).toHaveBeenCalledTimes(1);
  });

  it('renders the written-answer runner and re-emits its events', () => {
    const { host, component, query } = setup({
      mode: 'subjective',
      subjective: { prompt: 'Define an event horizon.', keyword: 'event horizon', questionNumber: 1, totalQuestions: 3 },
    });
    expect(host.textContent).toContain('Define an event horizon.');
    expect(query('magic-mcq-quiz-runner')).toBeNull();
    const spies = { change: vi.fn(), submit: vi.fn(), next: vi.fn(), retry: vi.fn() };
    component.subjectiveAnswerChange.subscribe(spies.change);
    component.subjectiveSubmitted.subscribe(spies.submit);
    component.subjectiveNext.subscribe(spies.next);
    component.subjectiveRetry.subscribe(spies.retry);
    const runner = query('magic-subjective-quiz-runner');
    runner.triggerEventHandler('answerChange', 'A boundary');
    runner.triggerEventHandler('submitted', 'A boundary');
    runner.triggerEventHandler('next', undefined);
    runner.triggerEventHandler('retry', undefined);
    expect(spies.change).toHaveBeenCalledWith('A boundary');
    expect(spies.submit).toHaveBeenCalledWith('A boundary');
    expect(spies.next).toHaveBeenCalledTimes(1);
    expect(spies.retry).toHaveBeenCalledTimes(1);
  });

  it('renders the result summary and re-emits its events', () => {
    const { host, component, query } = setup({
      mode: 'result',
      result: { correctCount: 3, totalCount: 4, title: 'Chapter 2 results' },
    });
    expect(host.textContent).toContain('3 of 4 correct');
    expect(component.regionLabel()).toBe('Black Hole results');
    const spies = { filter: vi.fn(), source: vi.fn(), retry: vi.fn(), next: vi.fn() };
    component.resultFilterChange.subscribe(spies.filter);
    component.resultReviewSource.subscribe(spies.source);
    component.resultRetry.subscribe(spies.retry);
    component.resultContinue.subscribe(spies.next);
    const summary = query('magic-quiz-result-summary');
    const missed = { id: 'q1', prompt: 'What?', isCorrect: false, sourceParagraphIndex: 4 };
    summary.triggerEventHandler('filterChange', 'missed');
    summary.triggerEventHandler('reviewSource', missed);
    summary.triggerEventHandler('retry', undefined);
    summary.triggerEventHandler('continued', undefined);
    expect(spies.filter).toHaveBeenCalledWith('missed');
    expect(spies.source).toHaveBeenCalledWith(missed);
    expect(spies.retry).toHaveBeenCalledTimes(1);
    expect(spies.next).toHaveBeenCalledTimes(1);
  });

  it('falls back to empty organism props and a custom region label', () => {
    const { fixture, host, component } = setup({ mode: 'mcq', ariaLabel: 'Quiz', backLabel: 'Back' });
    expect(component.regionLabel()).toBe('Quiz');
    expect(host.textContent).toContain('No questions are available yet.');
    expect(host.textContent).toContain('Back');
    fixture.componentRef.setInput('mode', 'result');
    fixture.detectChanges();
    expect(host.textContent).toContain('0 of 0 correct');
  });
});
