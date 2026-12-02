import type {
  AtomicSize,
  BaseOrganismProps,
  ColorIntent,
} from '../common/atomic.interface.js';

/**
 * Content sources a topic can be ingested from.
 *
 * - `wikipedia`: fetched by article title.
 * - `raw-text` / `markdown`: pasted content.
 * - `pdf` / `epub`: fetched from a URL.
 */
export const INGESTION_SOURCES = [
  'wikipedia',
  'raw-text',
  'markdown',
  'pdf',
  'epub',
] as const;

/** Ingestion source union. */
export type MagicIngestionSource = (typeof INGESTION_SOURCES)[number];

/** Pipeline stages reported while a topic is being ingested. */
export const INGESTION_STAGES = [
  'pending',
  'scraping',
  'extracting',
  'generating',
  'ready',
  'failed',
] as const;

/** Ingestion stage union. */
export type MagicIngestionStage = (typeof INGESTION_STAGES)[number];

/** Form values of `MagicTopicIngestionPanel`. */
export interface MagicIngestionValues {
  /** Topic title. */
  title: string;
  /** Content source. */
  source: MagicIngestionSource;
  /** Wikipedia article title or document URL (for `wikipedia`, `pdf`, `epub`). */
  query?: string;
  /** Pasted content (for `raw-text`, `markdown`). */
  content?: string;
  /** Uses the optional LLM tier for question generation when true. */
  useLlm?: boolean;
}

/** Live progress of an ingestion job (e.g., from server-sent events). */
export interface MagicIngestionProgress {
  /** Current stage. */
  stage: MagicIngestionStage;
  /** Progress from 0 to 100. */
  percent: number;
  /** Optional human-readable status message. */
  message?: string;
}

/** Field-level and top-level (`'form'`) validation errors. */
export type MagicIngestionErrors = Partial<
  Record<'title' | 'query' | 'content' | 'form', string>
>;

/**
 * Framework-agnostic Atomic Design contract for `MagicTopicIngestionPanel` (Organism).
 *
 * Composes `Card`, `FormField`, `TextInput`, `Select`, `SlideToggle`,
 * `ProgressIndicator`, `Chip`, `Alert` and `Button` into an admin form that
 * starts topic ingestion from Wikipedia, pasted text/Markdown or a PDF/EPUB URL,
 * optionally with the LLM tier, then follows the job stage by stage.
 */
export interface TopicIngestionPanelOrganismProps extends BaseOrganismProps {
  /** Optional heading. */
  title?: string;
  /** Controlled form values. */
  values?: Partial<MagicIngestionValues>;
  /** Initial values when uncontrolled. */
  defaultValues?: Partial<MagicIngestionValues>;
  /** Sources offered in the source selector (default: all). */
  availableSources?: readonly MagicIngestionSource[];
  /** Renders the LLM toggle when true (default `true`). */
  showLlmToggle?: boolean;
  /** Enables the LLM toggle; when false it is disabled with a hint (default `false`). */
  llmAvailable?: boolean;
  /** Job progress; when set the form locks and the stage tracker shows. */
  progress?: MagicIngestionProgress;
  /** Validation errors. */
  errors?: MagicIngestionErrors;
  /** Label of the submit button. */
  submitLabel?: string;
  /** Label of the reset button shown once the job ends. */
  resetLabel?: string;
  /** Applies elevated card styling when true. */
  elevated?: boolean;
  /** Semantic color intent. */
  color?: ColorIntent;
  /** Standardized density/size preset. */
  size?: AtomicSize;
  /** Disables every control when true. */
  disabled?: boolean;
  /** Shows a submitting state when true. */
  loading?: boolean;
  /** Fires whenever a form value changes. */
  onValuesChange?: (values: MagicIngestionValues) => void;
  /** Fires with the values when the form is submitted. */
  onSubmit?: (values: MagicIngestionValues) => void;
  /** Fires when the reset button is activated after a job ends. */
  onReset?: () => void;
}

/** Public alias for `TopicIngestionPanelOrganismProps`. */
export type MagicTopicIngestionPanelProps = TopicIngestionPanelOrganismProps;
