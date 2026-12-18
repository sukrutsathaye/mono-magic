import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/** One paragraph rendered by `MagicChapterReader`. */
export interface MagicReaderParagraph {
  /** Zero-based paragraph index within the whole topic. */
  index: number;
  /** Optional section heading rendered above the paragraph. */
  heading?: string;
  /** Paragraph body text. */
  text: string;
}

/**
 * Framework-agnostic Atomic Design contract for `MagicChapterReader` (Organism).
 *
 * Composes `Card`, `ProgressIndicator`, `Button` and `Alert` into a paginated
 * chapter reader: one chapter of paragraphs at a time, optional keyword
 * highlighting, a reading progress bar, Previous/Next navigation and a
 * "Quiz me on this chapter" call to action.
 */
export interface ChapterReaderOrganismProps extends BaseOrganismProps {
  /** Topic title rendered as the reader heading. */
  topicTitle: string;
  /** Optional chapter title; defaults to `Chapter {n} of {total}`. */
  chapterTitle?: string;
  /** Zero-based index of the chapter on screen. */
  chapterIndex: number;
  /** Total number of chapters in the topic. */
  totalChapters: number;
  /** Paragraphs of the current chapter. */
  paragraphs: readonly MagicReaderParagraph[];
  /** Chapters the reader has finished, used for the progress bar (default `chapterIndex`). */
  chaptersReadCount?: number;
  /** Terms highlighted inside paragraph text (case-insensitive, whole words). */
  highlightTerms?: readonly string[];
  /** Renders paragraph numbers in the margin when true. */
  showParagraphNumbers?: boolean;
  /** Topic-wide index of a paragraph to scroll to and emphasise (e.g., from a missed quiz answer). */
  focusParagraphIndex?: number;
  /** Renders the reading progress bar when true (default `true`). */
  showProgress?: boolean;
  /** Renders the quiz call to action when true (default `true`). */
  showQuizAction?: boolean;
  /** Label for the quiz call to action. */
  quizActionLabel?: string;
  /** Label for the previous-chapter button. */
  previousLabel?: string;
  /** Label for the next-chapter button. */
  nextLabel?: string;
  /** Overrides whether Previous is enabled (default `chapterIndex > 0`). */
  canGoPrevious?: boolean;
  /** Overrides whether Next is enabled (default `chapterIndex < totalChapters - 1`). */
  canGoNext?: boolean;
  /** Error message rendered in an `Alert` instead of the paragraphs. */
  errorMessage?: string;
  /** Message shown when the chapter has no paragraphs. */
  emptyMessage?: string;
  /** Applies elevated card styling when true. */
  elevated?: boolean;
  /** Semantic color intent for progress, highlights and actions. */
  color?: ColorIntent;
  /** Standardized density/size preset; also scales the reading font. */
  size?: AtomicSize;
  /** Disables navigation and actions when true. */
  disabled?: boolean;
  /** Shows a loading indicator in place of the paragraphs when true. */
  loading?: boolean;
  /** Fires with the requested zero-based chapter index on Previous/Next. */
  onChapterChange?: (chapterIndex: number) => void;
  /** Fires with the current chapter index when the quiz action is activated. */
  onQuizClick?: (chapterIndex: number) => void;
  /** Fires when the error alert's retry action is activated. */
  onRetry?: () => void;
}

/** Public alias for `ChapterReaderOrganismProps`. */
export type MagicChapterReaderProps = ChapterReaderOrganismProps;
