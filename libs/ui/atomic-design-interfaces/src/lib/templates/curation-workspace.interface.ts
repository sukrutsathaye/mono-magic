import type { BaseTemplateProps } from '../common/atomic.interface.js';
import type {
  KeywordCurationDeckOrganismProps,
  MagicKeywordDecision,
} from '../organisms/keyword-curation-deck.interface.js';
import type {
  MagicQuestionCurationFilter,
  QuestionCurationPanelOrganismProps,
} from '../organisms/question-curation-panel.interface.js';
import type {
  MagicIngestionValues,
  TopicIngestionPanelOrganismProps,
} from '../organisms/topic-ingestion-panel.interface.js';

/** Tabs of `MagicCurationWorkspaceTemplate`. */
export const CURATION_WORKSPACE_TABS = ['keywords', 'questions', 'ingestion'] as const;

/** Curation tab union. */
export type MagicCurationWorkspaceTab = (typeof CURATION_WORKSPACE_TABS)[number];

type ForwardedBase = 'id' | 'testId' | 'ariaLabel';

/** Keyword deck props the template forwards (callbacks are template-level). */
export type MagicCurationKeywordsProps = Omit<
  KeywordCurationDeckOrganismProps,
  ForwardedBase | 'topicTitle' | 'onDecision' | 'onIndexChange' | 'onFinish'
>;

/** Question panel props the template forwards (callbacks are template-level). */
export type MagicCurationQuestionsProps = Omit<
  QuestionCurationPanelOrganismProps,
  ForwardedBase | 'onApprovalChange' | 'onPromptSave' | 'onFilterChange' | 'onSearchChange'
>;

/** Ingestion panel props the template forwards (callbacks are template-level). */
export type MagicCurationIngestionProps = Omit<
  TopicIngestionPanelOrganismProps,
  ForwardedBase | 'onValuesChange' | 'onSubmit' | 'onReset'
>;

/**
 * Framework-agnostic Atomic Design contract for `MagicCurationWorkspaceTemplate` (Template).
 *
 * The teacher/admin workspace for one topic: a header with a back link, then
 * `Tabs` for `KeywordCurationDeck`, `QuestionCurationPanel` and
 * `TopicIngestionPanel`, with pending counts as tab badges.
 */
export interface CurationWorkspaceTemplateProps extends BaseTemplateProps {
  /** Topic title shown in the header and the keyword deck. */
  topicTitle: string;
  /** Text under the title (e.g. source and status). */
  subtitle?: string;
  /** Back link label (default "Back to library"). */
  backLabel?: string;
  /** Tabs to show, in order (default: those with props, else all). */
  availableTabs?: readonly MagicCurationWorkspaceTab[];
  /** Controlled active tab. */
  activeTab?: MagicCurationWorkspaceTab;
  /** Initial active tab when uncontrolled (default: first available). */
  defaultTab?: MagicCurationWorkspaceTab;
  /** Keyword deck props. */
  keywords?: MagicCurationKeywordsProps;
  /** Question panel props. */
  questions?: MagicCurationQuestionsProps;
  /** Ingestion panel props. */
  ingestion?: MagicCurationIngestionProps;
  /** Fires when the back link is activated. */
  onBack?: () => void;
  /** Fires when the active tab changes. */
  onTabChange?: (tab: MagicCurationWorkspaceTab) => void;
  /** Fires when a keyword is approved or rejected. */
  onKeywordDecision?: (keywordId: string, decision: MagicKeywordDecision) => void;
  /** Fires when the keyword deck moves to another card. */
  onKeywordIndexChange?: (index: number) => void;
  /** Fires when keyword review is finished. */
  onKeywordFinish?: () => void;
  /** Fires when a question's approval changes. */
  onQuestionApprovalChange?: (questionId: string, approved: boolean) => void;
  /** Fires when an edited question prompt is saved. */
  onQuestionPromptSave?: (questionId: string, prompt: string) => void;
  /** Fires when the question filter changes. */
  onQuestionFilterChange?: (filter: MagicQuestionCurationFilter) => void;
  /** Fires when the question search changes. */
  onQuestionSearchChange?: (query: string) => void;
  /** Fires when an ingestion form value changes. */
  onIngestionValuesChange?: (values: MagicIngestionValues) => void;
  /** Fires when ingestion is started. */
  onIngestionSubmit?: (values: MagicIngestionValues) => void;
  /** Fires when the ingestion panel is reset after a job. */
  onIngestionReset?: () => void;
}

/** Public alias for `CurationWorkspaceTemplateProps`. */
export type MagicCurationWorkspaceTemplateProps = CurationWorkspaceTemplateProps;
