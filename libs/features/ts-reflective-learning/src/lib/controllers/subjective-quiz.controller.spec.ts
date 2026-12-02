import { describe, expect, it, vi } from 'vitest';
import type { ReflectiveGradeBand } from '@mono-magic/data-access-ts-interfaces';
import { createFakeService, fail, okAsync } from '../testing/fake-service.js';
import { subjectiveQuestionFixture } from '../testing/fixtures.js';
import { SubjectiveQuizController } from './subjective-quiz.controller.js';

const questions = [
  subjectiveQuestionFixture('s1'),
  subjectiveQuestionFixture('s2', { approved: false }),
  subjectiveQuestionFixture('s3'),
];

const gradeAs = (band: ReflectiveGradeBand) => (questionId: string) =>
  okAsync({ questionId, similarityScore: 0.8, band, referenceAnswer: 'The boundary.' });

describe('SubjectiveQuizController', () => {
  it('walks approved questions, grades, retries and scores', async () => {
    const gradeSubjectiveAnswer = vi
      .fn()
      .mockImplementationOnce(gradeAs('wrong'))
      .mockImplementationOnce(gradeAs('likely_ok'))
      .mockImplementationOnce(gradeAs('correct'));
    const quiz = new SubjectiveQuizController(
      createFakeService({ listSubjectiveQuestions: () => okAsync(questions), gradeSubjectiveAnswer }),
    );

    quiz.next();
    quiz.retry();
    await quiz.submit();
    expect(gradeSubjectiveAnswer).not.toHaveBeenCalled();

    await quiz.load('t1');
    expect(quiz.getState().questions.map((q) => q.id)).toEqual(['s1', 's3']);
    expect(quiz.getState().current?.id).toBe('s1');

    await quiz.submit();
    expect(gradeSubjectiveAnswer).not.toHaveBeenCalled();
    quiz.next();
    expect(quiz.getState().questionIndex).toBe(0);

    quiz.setAnswer('A boundary');
    await quiz.submit();
    expect(gradeSubjectiveAnswer).toHaveBeenCalledWith('s1', 'A boundary');
    expect(quiz.getState().grade?.band).toBe('wrong');
    expect(quiz.getState().result).toMatchObject({ correctCount: 0, totalCount: 1, scorePercent: 0 });
    quiz.setAnswer('ignored after grading');
    expect(quiz.getState().answer).toBe('A boundary');

    quiz.retry();
    expect(quiz.getState()).toMatchObject({ answer: '', result: { totalCount: 0 } });
    expect(quiz.getState().grade).toBeUndefined();
    quiz.setAnswer('The event horizon boundary');
    await quiz.submit();
    expect(quiz.getState().grade?.band).toBe('likely-ok');

    quiz.next();
    expect(quiz.getState()).toMatchObject({ questionIndex: 1, answer: '', finished: false });
    quiz.setAnswer('Nothing escapes');
    await quiz.submit();
    quiz.next();
    expect(quiz.getState().finished).toBe(true);
    expect(quiz.getState().result).toMatchObject({ correctCount: 2, totalCount: 2, scorePercent: 100 });
    expect(quiz.getState().result.items.map((i) => i.id)).toEqual(['s1', 's3']);

    quiz.restart();
    expect(quiz.getState()).toMatchObject({ questionIndex: 0, finished: false, result: { totalCount: 0 } });
    expect(quiz.getState().current?.id).toBe('s1');
  });

  it('finishes immediately without approved questions and reports errors', async () => {
    const listSubjectiveQuestions = vi
      .fn()
      .mockReturnValueOnce(okAsync([subjectiveQuestionFixture('s9', { approved: false })]))
      .mockReturnValueOnce(fail('forbidden'))
      .mockReturnValueOnce(okAsync(questions));
    const quiz = new SubjectiveQuizController(
      createFakeService({
        listSubjectiveQuestions,
        gradeSubjectiveAnswer: vi.fn().mockReturnValueOnce(fail('model offline')).mockImplementation(gradeAs('correct')),
      }),
    );
    await quiz.load('t1');
    expect(quiz.getState()).toMatchObject({ finished: true, questions: [] });
    quiz.restart();
    expect(quiz.getState().finished).toBe(true);

    await quiz.load('t1');
    expect(quiz.getState()).toMatchObject({ loading: false, error: 'forbidden' });

    await quiz.load('t1');
    quiz.setAnswer('answer');
    await quiz.submit();
    expect(quiz.getState()).toMatchObject({ grading: false, error: 'model offline', answer: 'answer' });
    await quiz.submit();
    expect(quiz.getState().grade?.band).toBe('correct');
  });

  it('ignores input while grading and drops a grade superseded by a reload', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const gradeSubjectiveAnswer = vi.fn(async (id: string) => {
      await gate;
      return gradeAs('correct')(id);
    });
    const quiz = new SubjectiveQuizController(
      createFakeService({ listSubjectiveQuestions: () => okAsync(questions), gradeSubjectiveAnswer }),
    );
    await quiz.load('t1');
    quiz.setAnswer('first');
    const pending = quiz.submit();
    quiz.setAnswer('changed');
    await quiz.submit();
    expect(quiz.getState().answer).toBe('first');
    await quiz.load('t1');
    release();
    await pending;
    expect(quiz.getState().grade).toBeUndefined();
    expect(gradeSubjectiveAnswer).toHaveBeenCalledTimes(1);
  });
});
