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

/** The learner's progress in the topic, shown above the outline and in the quiz prompt. */
export interface MagicStudyProgress {
  /** Chapters completed. */
  chaptersCompleted: number;
  /** Chapters in the topic. */
  totalChapters: number;
  /** Overall quiz score in percent; omitted before the first quiz. */
  scorePercent?: number;
  /** Quizzes submitted so far. */
  quizzesTaken?: number;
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
 * The study page: a back link, a collapsible chapter outline, the
 * `ChapterReader`, and a quiz launcher. The launcher is a "Practice" button
 * that expands into a card picking a question count (`Slider`) and starting an
 * MCQ or written quiz on everything read so far. The same choices appear in a
 * quiz prompt dialog the host opens when a chapter is finished.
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
  /** Initial MCQ question count when uncontrolled (default: every available question). */
  defaultMcqCount?: number;
  /** Learner progress in the topic; hidden when omitted. */
  progress?: MagicStudyProgress;
  /** Controlled outline collapsed state. */
  outlineCollapsed?: boolean;
  /** Initial outline collapsed state when uncontrolled (default `false`). */
  defaultOutlineCollapsed?: boolean;
  /** Controlled launcher card open state. */
  launcherOpen?: boolean;
  /** Initial launcher card open state when uncontrolled (default `false`: only the button shows). */
  defaultLauncherOpen?: boolean;
  /** Opens the end-of-chapter quiz prompt dialog when true (host-controlled). */
  quizPromptOpen?: boolean;
  /** Label of the prompt's dismiss button (default "Keep reading"). */
  quizPromptDismissLabel?: string;
  /** Fires when the back link is activated. */
  onBack?: () => void;
  /** Fires when the chapter changes (outline or reader navigation). */
  onChapterChange?: (chapterIndex: number) => void;
  /** Fires when the MCQ question count changes. */
  onMcqCountChange?: (count: number) => void;
  /** Fires when a quiz is launched. */
  onStartQuiz?: (request: MagicQuizLaunchRequest) => void;
  /** Fires with the new collapsed state when the outline toggle is activated. */
  onOutlineCollapsedChange?: (collapsed: boolean) => void;
  /** Fires with the new open state when the launcher button or its close button is activated. */
  onLauncherOpenChange?: (open: boolean) => void;
  /** Fires when the quiz prompt is dismissed without starting a quiz. */
  onQuizPromptDismiss?: () => void;
  /** Fires when the reader's retry is activated. */
  onRetry?: () => void;
}

/** Public alias for `StudyReaderTemplateProps`. */
export type MagicStudyReaderTemplateProps = StudyReaderTemplateProps;
