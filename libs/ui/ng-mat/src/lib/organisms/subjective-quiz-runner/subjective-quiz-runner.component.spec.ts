import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { MagicSubjectiveGrade } from '@mono-magic/atomic-design-interfaces';
import { MagicSubjectiveQuizRunnerComponent } from './subjective-quiz-runner.component';

const GRADE: MagicSubjectiveGrade = {
  similarityScore: 0.824,
  band: 'likely-ok',
  referenceAnswer: 'The boundary beyond which nothing, not even light, can escape.',
  feedback: 'Mention that light cannot escape either.',
};

type Internals = {
  handleInput(event: Event): void;
  submit(): void;
  goNext(): void;
  tryAgain(): void;
};

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({
    imports: [MagicSubjectiveQuizRunnerComponent],
  });
  const fixture = TestBed.createComponent(MagicSubjectiveQuizRunnerComponent);
  fixture.componentRef.setInput('prompt', 'What is an event horizon?');
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const internals = component as unknown as Internals;
  const textarea = () =>
    host.querySelector<HTMLTextAreaElement>('[data-testid="subjective-quiz-answer"]');
  const type = (value: string) => {
    const el = textarea();
    if (!el) throw new Error('textarea missing');
    el.value = value;
    el.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  return { fixture, component, host, internals, textarea, type };
}

describe('MagicSubjectiveQuizRunnerComponent (ng-mat)', () => {
  it('renders the prompt, keyword chip and question counter', () => {
    const { host } = setup({
      title: 'Black Hole',
      keyword: 'event horizon',
      questionNumber: 2,
      totalQuestions: 5,
      testId: 'written',
    });
    expect(host.textContent).toContain('What is an event horizon?');
    expect(host.textContent).toContain('event horizon');
    expect(host.textContent).toContain('Question 2 of 5');
    expect(host.querySelector('[data-testid="written"]')).not.toBeNull();
  });

  it('labels a question without a total', () => {
    const { host } = setup({ questionNumber: 3 });
    expect(host.textContent).toContain('Question 3');
  });

  it('keeps uncontrolled answers, enforces minimum length and submits trimmed text', () => {
    const { component, internals, type } = setup({ minAnswerLength: 5 });
    const changeSpy = vi.fn();
    const submitSpy = vi.fn();
    component.answerChange.subscribe(changeSpy);
    component.submitted.subscribe(submitSpy);

    type('abc');
    expect(changeSpy).toHaveBeenCalledWith('abc');
    expect(component.canSubmit()).toBe(false);
    internals.submit();
    expect(submitSpy).not.toHaveBeenCalled();

    type('  where nothing escapes  ');
    expect(component.canSubmit()).toBe(true);
    internals.submit();
    expect(submitSpy).toHaveBeenCalledWith('where nothing escapes');
  });

  it('respects a controlled answer and shows a character counter', () => {
    const { component, host, type } = setup({
      answer: 'fixed',
      maxAnswerLength: 200,
    });
    const changeSpy = vi.fn();
    component.answerChange.subscribe(changeSpy);
    type('changed');
    expect(changeSpy).toHaveBeenCalledWith('changed');
    expect(component.currentAnswer()).toBe('fixed');
    expect(host.textContent).toContain('5 / 200');
  });

  it('shows the grade, similarity, reference and feedback, and locks the answer', () => {
    const { component, host, internals, type, textarea } = setup({
      answer: 'where nothing escapes',
      grade: GRADE,
    });
    const changeSpy = vi.fn();
    component.answerChange.subscribe(changeSpy);

    expect(component.graded()).toBe(true);
    expect(component.similarityPercent()).toBe(82);
    expect(component.bandLabel()).toBe('Mostly right');
    expect(component.bandColor()).toBe('primary');
    expect(component.canSubmit()).toBe(false);
    expect(host.textContent).toContain('82% match with the reference');
    expect(host.textContent).toContain('not even light');
    expect(host.textContent).toContain('Mention that light');
    expect(textarea()?.readOnly).toBe(true);

    type('edit');
    expect(changeSpy).not.toHaveBeenCalled();
    internals.submit();
  });

  it('clamps similarity and falls back when no grade is set', () => {
    const { fixture, component } = setup();
    expect(component.similarityPercent()).toBe(0);
    expect(component.bandLabel()).toBe('');
    expect(component.bandColor()).toBe('primary');

    fixture.componentRef.setInput('grade', { ...GRADE, similarityScore: 3, band: 'wrong', feedback: undefined });
    fixture.detectChanges();
    expect(component.similarityPercent()).toBe(100);
    expect(component.bandColor()).toBe('error');
  });

  it('emits next and retry, clearing uncontrolled text on retry', () => {
    const { fixture, component, internals, type } = setup();
    type('first try');
    fixture.componentRef.setInput('grade', GRADE);
    fixture.detectChanges();
    const nextSpy = vi.fn();
    const retrySpy = vi.fn();
    component.next.subscribe(nextSpy);
    component.retry.subscribe(retrySpy);

    internals.goNext();
    internals.tryAgain();
    expect(nextSpy).toHaveBeenCalledTimes(1);
    expect(retrySpy).toHaveBeenCalledTimes(1);
    expect(component.currentAnswer()).toBe('');

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.goNext();
    internals.tryAgain();
    expect(nextSpy).toHaveBeenCalledTimes(1);
    expect(retrySpy).toHaveBeenCalledTimes(1);
  });

  it('keeps a controlled answer on retry and hides retry when not allowed', () => {
    const { fixture, component, internals, host } = setup({
      answer: 'kept',
      grade: GRADE,
    });
    internals.tryAgain();
    expect(component.currentAnswer()).toBe('kept');

    fixture.componentRef.setInput('allowRetry', false);
    fixture.detectChanges();
    expect(host.querySelector('[data-testid="subjective-quiz-retry"]')).toBeNull();
  });

  it('shows loading, error and host states', () => {
    const { fixture, component, host } = setup({
      answer: 'some answer',
      loading: true,
      errorMessage: 'Grading failed',
      size: 'lg',
      color: 'tertiary',
      elevated: false,
    });
    expect(component.canSubmit()).toBe(false);
    expect(host.querySelector('[data-testid="subjective-quiz-loading"]')).not.toBeNull();
    expect(host.textContent).toContain('Grading failed');
    expect(host.className).toContain('magic-subjective-quiz-runner--loading');
    expect(host.className).toContain('magic-subjective-quiz-runner--size-lg');

    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('grade', GRADE);
    fixture.detectChanges();
    expect(host.className).toContain('magic-subjective-quiz-runner--disabled');
    expect(host.className).toContain('magic-subjective-quiz-runner--graded');
  });
});
