import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type {
  MagicMcqFeedback,
  MagicMcqQuestion,
} from '@mono-magic/atomic-design-interfaces';
import { MagicMcqQuizRunnerComponent } from './mcq-quiz-runner.component';

const QUESTIONS: readonly MagicMcqQuestion[] = [
  {
    id: 'q1',
    prompt: 'The boundary of a black hole is the ____.',
    contextLabel: 'From paragraph 12',
    options: [
      { id: 'a', label: 'event horizon' },
      { id: 'b', label: 'photon sphere' },
      { id: 'c', label: 'accretion disk' },
    ],
  },
  {
    id: 'q2',
    prompt: 'X-rays come from the ____.',
    options: [
      { id: 'a', label: 'accretion disk' },
      { id: 'b', label: 'singularity' },
    ],
  },
];

const FEEDBACK: readonly MagicMcqFeedback[] = [
  { questionId: 'q1', correctOptionId: 'a', isCorrect: false, explanation: 'Nothing escapes the event horizon.' },
  { questionId: 'q2', correctOptionId: 'a', isCorrect: true },
];

type Internals = {
  selectOption(id: string | undefined): void;
  goTo(index: number): void;
  submit(): void;
  finish(): void;
};

function setup(inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ imports: [MagicMcqQuizRunnerComponent] });
  const fixture = TestBed.createComponent(MagicMcqQuizRunnerComponent);
  fixture.componentRef.setInput('questions', QUESTIONS);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const host = fixture.nativeElement as HTMLElement;
  const internals = component as unknown as Internals;
  const button = (testId: string) =>
    host.querySelector<HTMLButtonElement>(`[data-testid="${testId}"] button`) ??
    host.querySelector<HTMLButtonElement>(`button[data-testid="${testId}"]`);
  return { fixture, component, host, internals, button };
}

describe('MagicMcqQuizRunnerComponent (ng-mat)', () => {
  it('renders the first question, its context and options', () => {
    const { host, component } = setup({ title: 'Black Hole', testId: 'quiz' });
    expect(component.currentQuestion()?.id).toBe('q1');
    expect(host.textContent).toContain('Question 1 of 2');
    expect(host.textContent).toContain('From paragraph 12');
    expect(host.textContent).toContain('photon sphere');
    expect(host.textContent).toContain('0 / 2 answered');
    expect(host.querySelector('[data-testid="quiz"]')).not.toBeNull();
  });

  it('tracks uncontrolled answers, progress and submit readiness', () => {
    const { fixture, component, internals, host } = setup();
    const answerSpy = vi.fn();
    const submitSpy = vi.fn();
    component.answerChange.subscribe(answerSpy);
    component.submitted.subscribe(submitSpy);

    internals.selectOption('a');
    fixture.detectChanges();
    expect(answerSpy).toHaveBeenCalledWith({ questionId: 'q1', optionId: 'a' });
    expect(component.answeredCount()).toBe(1);
    expect(component.progressPercent()).toBe(50);
    expect(component.canSubmit()).toBe(false);
    internals.submit();
    expect(submitSpy).not.toHaveBeenCalled();

    internals.goTo(1);
    internals.selectOption('b');
    fixture.detectChanges();
    expect(host.textContent).toContain('2 / 2 answered');
    expect(component.canSubmit()).toBe(true);
    internals.submit();
    expect(submitSpy).toHaveBeenCalledWith({ q1: 'a', q2: 'b' });
  });

  it('ignores undefined selections and selections while locked', () => {
    const { fixture, component, internals } = setup();
    const answerSpy = vi.fn();
    component.answerChange.subscribe(answerSpy);
    internals.selectOption(undefined);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    internals.selectOption('a');
    expect(answerSpy).not.toHaveBeenCalled();
  });

  it('allows partial submission when enabled', () => {
    const { component } = setup({ allowPartialSubmit: true, answers: { q1: 'c' } });
    expect(component.canSubmit()).toBe(true);
  });

  it('respects controlled answers and question index', () => {
    const { fixture, component, internals } = setup({
      answers: { q1: 'b' },
      questionIndex: 1,
    });
    const navSpy = vi.fn();
    component.questionChange.subscribe(navSpy);
    expect(component.currentQuestion()?.id).toBe('q2');

    internals.selectOption('a');
    internals.goTo(0);
    fixture.detectChanges();
    expect(component.currentAnswers()).toEqual({ q1: 'b' });
    expect(component.currentIndex()).toBe(1);
    expect(navSpy).toHaveBeenCalledWith(0);
  });

  it('navigates with the buttons and ignores out-of-range or disabled navigation', () => {
    const { fixture, component, internals, button } = setup();
    const navSpy = vi.fn();
    component.questionChange.subscribe(navSpy);

    button('mcq-quiz-next')?.click();
    fixture.detectChanges();
    expect(component.currentIndex()).toBe(1);
    expect(button('mcq-quiz-next')).toBeNull();

    button('mcq-quiz-previous')?.click();
    internals.goTo(-1);
    internals.goTo(5);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.goTo(1);
    expect(navSpy.mock.calls).toEqual([[1], [0]]);
  });

  it('clamps the starting index to the question list', () => {
    const { component } = setup({ defaultQuestionIndex: 9 });
    expect(component.currentIndex()).toBe(1);
  });

  it('switches to review mode with option states, score and explanation', () => {
    const { fixture, component, host, internals } = setup({
      answers: { q1: 'b', q2: 'a' },
      feedback: FEEDBACK,
    });
    const finishSpy = vi.fn();
    component.finished.subscribe(finishSpy);

    expect(component.reviewMode()).toBe(true);
    expect(component.correctCount()).toBe(1);
    expect(component.scorePercent()).toBe(50);
    expect(component.progressPercent()).toBe(50);
    expect(component.canSubmit()).toBe(false);
    expect(host.textContent).toContain('1 / 2 correct (50%)');
    const states = Array.from(
      host.querySelectorAll('[data-option-state]'),
    ).map((el) => el.getAttribute('data-option-state'));
    expect(states).toEqual(['correct', 'incorrect', 'neutral']);
    expect(host.textContent).toContain('Nothing escapes the event horizon.');

    internals.finish();
    expect(finishSpy).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    internals.finish();
    expect(finishSpy).toHaveBeenCalledTimes(1);
  });

  it('returns neutral option state without feedback for the current question', () => {
    const { component } = setup({ feedback: [] });
    expect(component.optionState(QUESTIONS[0].options[0])).toBe('neutral');
  });

  it('shows empty, error and host states', () => {
    const { fixture, component, host } = setup({
      questions: [],
      emptyMessage: 'Nothing to answer',
      errorMessage: 'Submission failed',
      size: 'lg',
      color: 'secondary',
      elevated: false,
    });
    expect(host.textContent).toContain('Nothing to answer');
    expect(host.textContent).toContain('Submission failed');
    expect(component.progressPercent()).toBe(0);
    expect(component.scorePercent()).toBe(0);
    expect(component.canSubmit()).toBe(false);
    expect(component.optionState({ id: 'a', label: 'a' })).toBe('neutral');
    expect(host.className).toContain('magic-mcq-quiz-runner--size-lg');

    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(host.className).toContain('magic-mcq-quiz-runner--loading');
    expect(host.className).toContain('magic-mcq-quiz-runner--disabled');
  });
});
