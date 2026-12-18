import { describe, expect, it, vi } from 'vitest';
import type { McqAnswerSubmissionItem } from '@mono-magic/data-access-ts-interfaces';
import { createFakeService, fail, okAsync } from '../testing/fake-service.js';
import { mcqQuestionFixture } from '../testing/fixtures.js';
import { McqQuizController } from './mcq-quiz.controller.js';

const session = {
  sessionId: 's1',
  topicId: 't1',
  maxParagraphIndex: 9,
  questions: [mcqQuestionFixture('q1'), mcqQuestionFixture('q2', 3), mcqQuestionFixture('q3', 6)],
};

const grade = (_id: string, answers: ReadonlyArray<McqAnswerSubmissionItem>) =>
  okAsync({
    sessionId: 's1',
    correctCount: answers.filter((a) => a.selectedAnswer === 'spacetime').length,
    totalCount: answers.length,
    scorePercent: 50,
    evaluations: answers.map((a) => ({
      questionId: a.questionId,
      prompt: 'P',
      selectedAnswer: a.selectedAnswer,
      correctAnswer: 'spacetime',
      isCorrect: a.selectedAnswer === 'spacetime',
    })),
  });

describe('McqQuizController', () => {
  it('starts, records answers, navigates and grades by option text', async () => {
    const createMcqQuiz = vi.fn(() => okAsync(session));
    const submitMcqQuiz = vi.fn(grade);
    const quiz = new McqQuizController(createFakeService({ createMcqQuiz, submitMcqQuiz }));

    await quiz.submit();
    expect(submitMcqQuiz).not.toHaveBeenCalled();

    await quiz.start('t1', 9, 3);
    expect(createMcqQuiz).toHaveBeenCalledWith('t1', 9, 3);
    expect(quiz.getState().questions.map((q) => q.contextLabel)).toEqual(['Paragraph 1', 'Paragraph 4', 'Paragraph 7']);

    quiz.answer('q1', 'q1-a');
    quiz.answer('q2', 'q2-b');
    quiz.answer('q3', 'missing-option');
    quiz.setQuestionIndex(5);
    expect(quiz.getState().questionIndex).toBe(2);
    quiz.setQuestionIndex(-1);
    expect(quiz.getState().questionIndex).toBe(0);

    await quiz.submit();
    expect(submitMcqQuiz).toHaveBeenCalledWith('s1', [
      { questionId: 'q1', selectedAnswer: 'spacetime' },
      { questionId: 'q2', selectedAnswer: 'nebula' },
    ]);
    const state = quiz.getState();
    expect(state.feedback).toEqual([
      { questionId: 'q1', correctOptionId: 'q1-a', isCorrect: true },
      { questionId: 'q2', correctOptionId: 'q2-a', isCorrect: false },
    ]);
    expect(state.result).toMatchObject({ correctCount: 1, totalCount: 2, scorePercent: 50 });
    expect(state.result?.items[1]).toMatchObject({ userAnswer: 'nebula', expectedAnswer: 'spacetime' });

    quiz.answer('q1', 'q1-b');
    await quiz.submit();
    expect(quiz.getState().answers['q1']).toBe('q1-a');
    expect(submitMcqQuiz).toHaveBeenCalledTimes(1);

    quiz.reset();
    expect(quiz.getState()).toMatchObject({ questions: [], answers: {}, feedback: [] });
    expect(quiz.getState().result).toBeUndefined();
  });

  it('reports start and submit errors and keeps answers for a retry', async () => {
    const createMcqQuiz = vi.fn().mockReturnValueOnce(fail('no questions')).mockReturnValue(okAsync(session));
    const submitMcqQuiz = vi.fn().mockReturnValueOnce(fail('timeout')).mockImplementation(grade);
    const quiz = new McqQuizController(createFakeService({ createMcqQuiz, submitMcqQuiz }));

    await quiz.start('t1', 0);
    expect(quiz.getState()).toMatchObject({ loading: false, error: 'no questions' });
    expect(quiz.getState().questionIndex).toBe(0);
    quiz.setQuestionIndex(3);
    expect(quiz.getState().questionIndex).toBe(0);

    await quiz.start('t1', 0);
    quiz.answer('q1', 'q1-a');
    await quiz.submit();
    expect(quiz.getState()).toMatchObject({ submitting: false, error: 'timeout', answers: { q1: 'q1-a' } });
    await quiz.submit();
    expect(quiz.getState().error).toBeUndefined();
    expect(quiz.getState().result?.totalCount).toBe(1);
  });

  it('ignores answers while submitting and drops results after a reset', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const submitMcqQuiz = vi.fn(async (id: string, answers: ReadonlyArray<McqAnswerSubmissionItem>) => {
      await gate;
      return grade(id, answers);
    });
    const quiz = new McqQuizController(createFakeService({ createMcqQuiz: () => okAsync(session), submitMcqQuiz }));
    await quiz.start('t1', 9);
    quiz.answer('q1', 'q1-a');
    const pending = quiz.submit();
    quiz.answer('q2', 'q2-a');
    await quiz.submit();
    expect(quiz.getState().answers).toEqual({ q1: 'q1-a' });
    quiz.reset();
    release();
    await pending;
    expect(quiz.getState().result).toBeUndefined();

    const slowStart = vi.fn(async () => {
      await gate;
      return okAsync(session);
    });
    const restarted = new McqQuizController(createFakeService({ createMcqQuiz: slowStart }));
    const starting = restarted.start('t1', 9);
    restarted.reset();
    await starting;
    expect(restarted.getState().session).toBeUndefined();
  });
});
