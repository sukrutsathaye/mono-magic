import type { BaseTemplateProps } from '../common/atomic.interface.js';
import type { ChapterReaderOrganismProps } from '../organisms/chapter-reader.interface.js';
import type { MagicQuizResultKind } from '../organisms/quiz-result-summary.interface.js';

/** Chapter reader props the template forwards (callbacks are template-level). */
export type MagicStudyReaderReaderProps = Omit<
  ChapterReaderOrganismProps,
  'id' | 'testId' | 'ariaLabel' | 'onChapterChange' | 'onQuizClick' | 'onRetry'
>;

/** An entry of the chapter outline. */
export interface MagicStudyChapter {
  /** Zero-based chapter index. */
  index: number;
  /** Chapter title. */
  title: string;
  /** True once the chapter has been read. */
  read?: boolean;
}

/** Request emitted when a chapter quiz is launched. */
export interface MagicQuizLaunchRequest {
  /** Quiz kind. */
  kind: MagicQuizResultKind;
  /** Chapter the quiz covers. */
  chapterIndex: number;
  /** Number of questions requested (MCQ only). */
  questionCount?: number;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicStudyReaderTemplate` (Template).
 *
 * The study page: a back link, a chapter outline, the `ChapterReader`, and a
 * quiz launcher card that picks a question count (`Slider`) and starts an MCQ
 * or written quiz for the current chapter.
 */
export interface StudyReaderTemplateProps extends BaseTemplateProps {
  /** Props forwarded to the chapter reader. */
  reader: MagicStudyReaderReaderProps;
  /** Chapter outline; hidden when empty. */
  chapters?: readonly MagicStudyChapter[];
  /** Back link label (default "Back to library"). */
  backLabel?: string;
  /** MCQ questions available for the current chapter. */
  availableMcqCount?: number;
  /** Written questions available for the current chapter. */
  availableSubjectiveCount?: number;
  /** Controlled MCQ question count. */
  mcqCount?: number;
  /** Initial MCQ question count when uncontrolled (default 5, capped by availability). */
  defaultMcqCount?: number;
  /** Fires when the back link is activated. */
  onBack?: () => void;
  /** Fires when the chapter changes (outline or reader navigation). */
  onChapterChange?: (chapterIndex: number) => void;
  /** Fires when the MCQ question count changes. */
  onMcqCountChange?: (count: number) => void;
  /** Fires when a quiz is launched. */
  onStartQuiz?: (request: MagicQuizLaunchRequest) => void;
  /** Fires when the reader's retry is activated. */
  onRetry?: () => void;
}

/** Public alias for `StudyReaderTemplateProps`. */
export type MagicStudyReaderTemplateProps = StudyReaderTemplateProps;
