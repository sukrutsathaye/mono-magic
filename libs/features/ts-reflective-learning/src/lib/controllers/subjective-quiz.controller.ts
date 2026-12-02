import type { MagicQuizResultItem, MagicSubjectiveGrade } from '@mono-magic/atomic-design-interfaces';
import type {
  IReflectiveLearningService,
  ReflectiveSubjectiveQuestionDTO,
} from '@mono-magic/data-access-ts-interfaces';
import { BaseController, type AsyncState } from '../core/controller.js';
import { toSubjectiveGrade, toSubjectiveResultItem } from '../mappers/reflective.mappers.js';
import type { QuizScore } from './mcq-quiz.controller.js';

/** State of a subjective (free-text) quiz. */
export interface SubjectiveQuizState extends AsyncState {
  /** Approved questions of the topic. */
  readonly questions: readonly ReflectiveSubjectiveQuestionDTO[];
  /** Zero-based index of the question on screen. */
  readonly questionIndex: number;
  /** Question on screen, if any. */
  readonly current?: ReflectiveSubjectiveQuestionDTO;
  /** Draft answer of the question on screen. */
  readonly answer: string;
  /** Grade of the question on screen, once submitted. */
  readonly grade?: MagicSubjectiveGrade;
  /** True while the answer is being graded. */
  readonly grading: boolean;
  /** True once every question was answered. */
  readonly finished: boolean;
  /** Running score over the graded questions. */
  readonly result: QuizScore;
}

const EMPTY_SCORE: QuizScore = { correctCount: 0, totalCount: 0, scorePercent: 0, items: [] };

const INITIAL: SubjectiveQuizState = {
  loading: false,
  grading: false,
  finished: false,
  questions: [],
  questionIndex: 0,
  answer: '',
  result: EMPTY_SCORE,
};

function score(items: readonly MagicQuizResultItem[]): QuizScore {
  const correctCount = items.filter((item) => item.isCorrect).length;
  return {
    correctCount,
    totalCount: items.length,
    scorePercent: items.length === 0 ? 0 : Math.round((correctCount / items.length) * 100),
    items,
  };
}

/**
 * Walks the approved subjective questions of a topic one at a time, grades
 * each free-text answer by semantic similarity and keeps a running score.
 *
 * @example
 * ```ts
 * const quiz = new SubjectiveQuizController(service);
 * await quiz.load(topicId);
 * quiz.setAnswer('The boundary beyond which light cannot escape.');
 * await quiz.submit(); // state.grade
 * quiz.next();
 * ```
 */
export class SubjectiveQuizController extends BaseController<SubjectiveQuizState> {
  private readonly graded = new Map<string, MagicQuizResultItem>();

  constructor(private readonly service: IReflectiveLearningService) {
    super(INITIAL);
  }

  /** Loads the approved questions of `topicId` and shows the first. */
  async load(topicId: string): Promise<void> {
    this.graded.clear();
    this.cancel('grade');
    this.store.set({ ...INITIAL, loading: true });
    const result = await this.latest('load', () => this.service.listSubjectiveQuestions(topicId));
    if (!result) {
      return;
    }
    if (!result.ok) {
      this.store.patch({ loading: false, error: result.error.message });
      return;
    }
    const questions = result.value.filter((q) => q.approved);
    this.store.patch({ loading: false, questions, finished: questions.length === 0, ...this.show(questions, 0) });
  }

  /** Updates the draft answer; ignored once graded. */
  setAnswer(answer: string): void {
    const { grade, grading } = this.getState();
    if (!grade && !grading) {
      this.store.patch({ answer });
    }
  }

  /** Grades the draft answer of the question on screen. */
  async submit(): Promise<void> {
    const { current, answer, grade, grading } = this.getState();
    if (!current || grade || grading || answer.trim().length === 0) {
      return;
    }
    this.store.patch({ grading: true, error: undefined });
    const result = await this.latest('grade', () => this.service.gradeSubjectiveAnswer(current.id, answer));
    if (!result) {
      return;
    }
    if (!result.ok) {
      this.store.patch({ grading: false, error: result.error.message });
      return;
    }
    this.graded.set(current.id, toSubjectiveResultItem(current, answer, result.value));
    this.store.patch({
      grading: false,
      grade: toSubjectiveGrade(result.value),
      result: score([...this.graded.values()]),
    });
  }

  /** Clears the grade of the question on screen so it can be answered again. */
  retry(): void {
    const { current, grade } = this.getState();
    if (!current || !grade) {
      return;
    }
    this.graded.delete(current.id);
    this.store.patch({ grade: undefined, answer: '', result: score([...this.graded.values()]) });
  }

  /** Moves past the graded question; finishes after the last one. */
  next(): void {
    const { questions, questionIndex, grade } = this.getState();
    if (!grade) {
      return;
    }
    const nextIndex = questionIndex + 1;
    if (nextIndex >= questions.length) {
      this.store.patch({ finished: true });
      return;
    }
    this.store.patch(this.show(questions, nextIndex));
  }

  /** Starts over with the same questions. */
  restart(): void {
    this.graded.clear();
    this.cancel('grade');
    const { questions } = this.getState();
    this.store.set({ ...INITIAL, questions, finished: questions.length === 0, ...this.show(questions, 0) });
  }

  private show(
    questions: readonly ReflectiveSubjectiveQuestionDTO[],
    index: number,
  ): Pick<SubjectiveQuizState, 'questionIndex' | 'current' | 'answer' | 'grade'> {
    return { questionIndex: index, current: questions[index], answer: '', grade: undefined };
  }
}
