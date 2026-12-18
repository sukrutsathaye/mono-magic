import type {
  MagicMcqAnswers,
  MagicMcqFeedback,
  MagicMcqQuestion,
  MagicQuizResultItem,
} from '@mono-magic/atomic-design-interfaces';
import type {
  IReflectiveLearningService,
  ReflectiveMcqQuizSessionDTO,
} from '@mono-magic/data-access-ts-interfaces';
import { BaseController, type AsyncState } from '../core/controller.js';
import { toMcqFeedback, toMcqQuestion, toMcqResultItem } from '../mappers/reflective.mappers.js';

/** Score of a submitted quiz. */
export interface QuizScore {
  /** Correct answers. */
  readonly correctCount: number;
  /** Graded questions. */
  readonly totalCount: number;
  /** Score in percent (0-100). */
  readonly scorePercent: number;
  /** One row per graded question, for the result summary. */
  readonly items: readonly MagicQuizResultItem[];
}

/** State of an MCQ quiz. */
export interface McqQuizState extends AsyncState {
  /** Active session, once started. */
  readonly session?: ReflectiveMcqQuizSessionDTO;
  /** Questions mapped for the quiz runner. */
  readonly questions: readonly MagicMcqQuestion[];
  /** Zero-based index of the question on screen. */
  readonly questionIndex: number;
  /** Selected option id per question id. */
  readonly answers: MagicMcqAnswers;
  /** Per-question feedback, filled after submission. */
  readonly feedback: readonly MagicMcqFeedback[];
  /** True while answers are being graded. */
  readonly submitting: boolean;
  /** Score, filled after submission. */
  readonly result?: QuizScore;
}

const INITIAL: McqQuizState = {
  loading: false,
  submitting: false,
  questions: [],
  questionIndex: 0,
  answers: {},
  feedback: [],
};

/**
 * Runs a chapter-gated multiple-choice quiz: starts a session, records the
 * selected option per question and submits the answers for grading.
 *
 * The service grades by option text, so the controller translates option ids
 * to their text on submit and the correct text back to an option id.
 *
 * @example
 * ```ts
 * const quiz = new McqQuizController(service);
 * await quiz.start(topicId, reader.getState().maxParagraphIndex, 5);
 * quiz.answer(questionId, optionId);
 * await quiz.submit();
 * quiz.getState().result?.scorePercent;
 * ```
 */
export class McqQuizController extends BaseController<McqQuizState> {
  constructor(private readonly service: IReflectiveLearningService) {
    super(INITIAL);
  }

  /** Starts a new session over paragraphs `0..maxParagraphIndex`. */
  async start(topicId: string, maxParagraphIndex: number, count?: number): Promise<void> {
    this.cancel('submit');
    this.store.set({ ...INITIAL, loading: true });
    const result = await this.latest('start', () =>
      this.service.createMcqQuiz(topicId, maxParagraphIndex, count),
    );
    if (!result) {
      return;
    }
    if (!result.ok) {
      this.store.patch({ loading: false, error: result.error.message });
      return;
    }
    this.store.patch({
      loading: false,
      session: result.value,
      questions: result.value.questions.map(toMcqQuestion),
    });
  }

  /** Selects `optionId` for `questionId`; ignored once submitted. */
  answer(questionId: string, optionId: string): void {
    const { result, answers, submitting } = this.getState();
    if (result || submitting) {
      return;
    }
    this.store.patch({ answers: { ...answers, [questionId]: optionId } });
  }

  /** Shows the question at `index` (clamped to the question range). */
  setQuestionIndex(index: number): void {
    const last = Math.max(0, this.getState().questions.length - 1);
    this.store.patch({ questionIndex: Math.min(Math.max(0, index), last) });
  }

  /** Submits the answered questions for grading. */
  async submit(): Promise<void> {
    const { session, answers, result: graded, submitting } = this.getState();
    if (!session || graded || submitting) {
      return;
    }
    const items = session.questions.flatMap((question) => {
      const option = question.options.find((o) => o.id === answers[question.id]);
      return option ? [{ questionId: question.id, selectedAnswer: option.text }] : [];
    });
    this.store.patch({ submitting: true, error: undefined });
    const result = await this.latest('submit', () => this.service.submitMcqQuiz(session.sessionId, items));
    if (!result) {
      return;
    }
    if (!result.ok) {
      this.store.patch({ submitting: false, error: result.error.message });
      return;
    }
    const byId = new Map(session.questions.map((q) => [q.id, q]));
    const { correctCount, totalCount, scorePercent, evaluations } = result.value;
    this.store.patch({
      submitting: false,
      feedback: evaluations.map((e) => toMcqFeedback(e, byId.get(e.questionId))),
      result: {
        correctCount,
        totalCount,
        scorePercent,
        items: evaluations.map(toMcqResultItem),
      },
    });
  }

  /** Clears the session. */
  reset(): void {
    this.cancel('start');
    this.cancel('submit');
    this.store.set(INITIAL);
  }
}
