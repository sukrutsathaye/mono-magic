import type {
  MagicCurationKeyword,
  MagicCurationQuestion,
  MagicKeywordDecision,
} from '@mono-magic/atomic-design-interfaces';
import type {
  IReflectiveLearningService,
  ReflectiveParagraphDTO,
} from '@mono-magic/data-access-ts-interfaces';
import { BaseController, type AsyncState } from '../core/controller.js';
import { toCurationKeyword, toCurationQuestion } from '../mappers/reflective.mappers.js';

/** State of the teacher curation workspace. */
export interface CurationState extends AsyncState {
  /** Topic under review. */
  readonly topicId?: string;
  /** Keyword cards. */
  readonly keywords: readonly MagicCurationKeyword[];
  /** Index of the keyword card on screen. */
  readonly keywordIndex: number;
  /** Subjective question rows. */
  readonly questions: readonly MagicCurationQuestion[];
  /** Keywords without a decision. */
  readonly pendingKeywordCount: number;
  /** Questions not approved yet. */
  readonly pendingQuestionCount: number;
  /** Ids of keywords and questions with a save in flight. */
  readonly savingIds: readonly string[];
}

const INITIAL: CurationState = {
  loading: false,
  keywords: [],
  keywordIndex: 0,
  questions: [],
  pendingKeywordCount: 0,
  pendingQuestionCount: 0,
  savingIds: [],
};

function counts(
  keywords: readonly MagicCurationKeyword[],
  questions: readonly MagicCurationQuestion[],
): Pick<CurationState, 'keywords' | 'questions' | 'pendingKeywordCount' | 'pendingQuestionCount'> {
  return {
    keywords,
    questions,
    pendingKeywordCount: keywords.filter((k) => !k.decision).length,
    pendingQuestionCount: questions.filter((q) => !q.approved).length,
  };
}

/** Index of the first undecided keyword after `from`, wrapping around; `from` when none. */
function nextUndecided(keywords: readonly MagicCurationKeyword[], from: number): number {
  for (let step = 1; step <= keywords.length; step += 1) {
    const index = (from + step) % keywords.length;
    if (!keywords[index].decision) {
      return index;
    }
  }
  return from;
}

/**
 * Lets a teacher approve or reject extracted keywords and approve or edit the
 * generated subjective questions of a topic.
 *
 * Every change is applied optimistically and rolled back if the service
 * rejects it, so the UI stays responsive on slow networks.
 *
 * @example
 * ```ts
 * const curation = new CurationController(service);
 * await curation.load(topicId);
 * await curation.decideKeyword('kw-1', 'approved');
 * await curation.setQuestionApproval('q-1', true);
 * ```
 */
export class CurationController extends BaseController<CurationState> {
  constructor(private readonly service: IReflectiveLearningService) {
    super(INITIAL);
  }

  /**
   * Loads keywords and questions of `topicId`. Pass the topic paragraphs to
   * show a context snippet on each keyword card.
   */
  async load(topicId: string, paragraphs: readonly ReflectiveParagraphDTO[] = []): Promise<void> {
    this.store.set({ ...INITIAL, topicId, loading: true });
    const result = await this.latest('load', async () => {
      const [keywords, questions] = await Promise.all([
        this.service.listKeywordsForCuration(topicId),
        this.service.listSubjectiveQuestions(topicId),
      ]);
      if (!keywords.ok) {
        return keywords;
      }
      if (!questions.ok) {
        return questions;
      }
      return { ok: true as const, value: { keywords: keywords.value, questions: questions.value } };
    });
    if (!result) {
      return;
    }
    if (!result.ok) {
      this.store.patch({ loading: false, error: result.error.message });
      return;
    }
    const keywords = result.value.keywords.map((k) => toCurationKeyword(k, paragraphs));
    const firstPending = keywords.findIndex((k) => !k.decision);
    this.store.patch({
      loading: false,
      keywordIndex: Math.max(0, firstPending),
      ...counts(keywords, result.value.questions.map(toCurationQuestion)),
    });
  }

  /** Shows the keyword card at `index` (clamped to the card range). */
  setKeywordIndex(index: number): void {
    const last = Math.max(0, this.getState().keywords.length - 1);
    this.store.patch({ keywordIndex: Math.min(Math.max(0, index), last) });
  }

  /** Approves or rejects a keyword and moves to the next undecided one. */
  async decideKeyword(keywordId: string, decision: MagicKeywordDecision): Promise<void> {
    const { topicId, keywords } = this.getState();
    const index = keywords.findIndex((k) => k.id === keywordId);
    if (topicId === undefined || index < 0 || this.isSaving(keywordId)) {
      return;
    }
    const previous = keywords[index];
    const updated = keywords.map((k, i) => (i === index ? { ...k, decision } : k));
    this.store.patch({
      ...counts(updated, this.getState().questions),
      keywordIndex: nextUndecided(updated, index),
      savingIds: [...this.getState().savingIds, keywordId],
      error: undefined,
    });
    const result = await this.service.curateKeyword(topicId, keywordId, decision === 'approved');
    if (this.getState().topicId !== topicId) {
      return;
    }
    const replacement = result.ok ? { ...previous, decision } : previous;
    this.replaceKeyword(keywordId, replacement, result.ok ? undefined : result.error.message);
  }

  /** Approves or withdraws approval of a question. */
  setQuestionApproval(questionId: string, approved: boolean): Promise<void> {
    return this.saveQuestion(questionId, { approved });
  }

  /** Saves an edited question prompt, keeping its approval. */
  saveQuestionPrompt(questionId: string, prompt: string): Promise<void> {
    const question = this.getState().questions.find((q) => q.id === questionId);
    return this.saveQuestion(questionId, { prompt, approved: question?.approved ?? false });
  }

  private async saveQuestion(
    questionId: string,
    patch: { readonly prompt?: string; readonly approved: boolean },
  ): Promise<void> {
    const { topicId, questions } = this.getState();
    const previous = questions.find((q) => q.id === questionId);
    if (topicId === undefined || !previous || this.isSaving(questionId)) {
      return;
    }
    this.replaceQuestion(questionId, { ...previous, ...patch }, undefined, true);
    const result = await this.service.curateSubjectiveQuestion(topicId, questionId, patch);
    if (this.getState().topicId !== topicId) {
      return;
    }
    if (result.ok) {
      this.replaceQuestion(questionId, toCurationQuestion(result.value));
    } else {
      this.replaceQuestion(questionId, previous, result.error.message);
    }
  }

  private isSaving(id: string): boolean {
    return this.getState().savingIds.includes(id);
  }

  private replaceKeyword(id: string, keyword: MagicCurationKeyword, error?: string): void {
    const { keywords, questions, savingIds } = this.getState();
    this.store.patch({
      ...counts(keywords.map((k) => (k.id === id ? keyword : k)), questions),
      savingIds: savingIds.filter((s) => s !== id),
      ...(error ? { error } : {}),
    });
  }

  private replaceQuestion(id: string, question: MagicCurationQuestion, error?: string, saving = false): void {
    const { keywords, questions, savingIds } = this.getState();
    const others = savingIds.filter((s) => s !== id);
    this.store.patch({
      ...counts(keywords, questions.map((q) => (q.id === id ? question : q))),
      savingIds: saving ? [...others, id] : others,
      ...(error ? { error } : saving ? { error: undefined } : {}),
    });
  }
}
