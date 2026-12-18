import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { MatInput } from '@angular/material/input';
import type {
  AtomicSize,
  ColorIntent,
  MagicIngestionErrors,
  MagicIngestionProgress,
  MagicIngestionSource,
  MagicIngestionStage,
  MagicIngestionValues,
  SelectOption,
  TopicIngestionPanelOrganismProps,
} from '@mono-magic/atomic-design-interfaces';
import { INGESTION_SOURCES } from '@mono-magic/atomic-design-interfaces';
import { MagicButtonComponent } from '../../atoms/button/button.component';
import { MagicChipComponent } from '../../atoms/chip/chip.component';
import { MagicProgressIndicatorComponent } from '../../atoms/progress-indicator/progress-indicator.component';
import { MagicSlideToggleComponent } from '../../atoms/slide-toggle/slide-toggle.component';
import { MagicTextInputComponent } from '../../atoms/text-input/text-input.component';
import type { SignalProps } from '../../core/signal-props';
import { MagicAlertComponent } from '../../molecules/alert/alert.component';
import { MagicCardComponent } from '../../molecules/card/card.component';
import { MagicFormFieldComponent } from '../../molecules/form-field/form-field.component';
import { MagicSelectComponent } from '../../molecules/select/select.component';

export type {
  MagicIngestionErrors,
  MagicIngestionProgress,
  MagicIngestionSource,
  MagicIngestionStage,
  MagicIngestionValues,
};

type TopicIngestionPanelSignalInputs = Omit<
  TopicIngestionPanelOrganismProps,
  'onValuesChange' | 'onSubmit' | 'onReset'
>;

/** Human-readable labels of each ingestion source. */
export const INGESTION_SOURCE_LABELS: Record<MagicIngestionSource, string> = {
  wikipedia: 'Wikipedia article',
  'raw-text': 'Pasted text',
  markdown: 'Pasted Markdown',
  pdf: 'PDF from URL',
  epub: 'EPUB from URL',
};

/** Stages shown in the tracker, in pipeline order (`failed` is reported separately). */
const TRACKED_STAGES: readonly Exclude<MagicIngestionStage, 'failed'>[] = [
  'pending',
  'scraping',
  'extracting',
  'generating',
  'ready',
];

const STAGE_LABELS: Record<MagicIngestionStage, string> = {
  pending: 'Queued',
  scraping: 'Fetching',
  extracting: 'Keywords',
  generating: 'Questions',
  ready: 'Ready',
  failed: 'Failed',
};

/** Sources whose content comes from a query (article title or URL). */
const QUERY_SOURCES: ReadonlySet<MagicIngestionSource> = new Set(['wikipedia', 'pdf', 'epub']);

/** Tracker state of a single stage. */
export type MagicIngestionStageState = 'done' | 'current' | 'upcoming';

/**
 * Angular 22 Material 3 standalone implementation of `MagicTopicIngestionPanel` (Organism).
 *
 * Composes `MagicCardComponent`, `MagicFormFieldComponent`, `MagicTextInputComponent`,
 * `MagicSelectComponent`, a Material `textarea`, `MagicSlideToggleComponent`,
 * `MagicProgressIndicatorComponent`, `MagicChipComponent`, `MagicAlertComponent`
 * and `MagicButtonComponent` into an admin form that starts topic ingestion from
 * Wikipedia, pasted text/Markdown or a PDF/EPUB URL, then follows the job stage
 * by stage. The form locks while a job runs and offers a reset once it ends.
 *
 * @example
 * ```html
 * <magic-topic-ingestion-panel
 *   title="Add a topic"
 *   [progress]="job()"
 *   [llmAvailable]="llmConfigured"
 *   (submitted)="ingest($event)"
 *   (resetRequested)="job.set(undefined)"
 * />
 * ```
 */
@Component({
  selector: 'magic-topic-ingestion-panel',
  standalone: true,
  imports: [
    MatInput,
    MagicAlertComponent,
    MagicButtonComponent,
    MagicCardComponent,
    MagicChipComponent,
    MagicFormFieldComponent,
    MagicProgressIndicatorComponent,
    MagicSelectComponent,
    MagicSlideToggleComponent,
    MagicTextInputComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
    '[class]': 'hostClasses()',
  },
  templateUrl: './topic-ingestion-panel.component.html',
  styleUrl: './topic-ingestion-panel.component.scss',
})
export class MagicTopicIngestionPanelComponent
  implements SignalProps<TopicIngestionPanelSignalInputs>
{
  /** Id applied to the inner panel region (removed from the host). */
  readonly id = input<string>();
  /** Rendered as `data-testid` on the panel region. */
  readonly testId = input<string>();
  /** Accessible name of the form. */
  readonly ariaLabel = input<string>();
  /** Optional heading. */
  readonly title = input<string>();
  /** Controlled form values. */
  readonly values = input<Partial<MagicIngestionValues> | undefined>(undefined);
  /** Initial values when uncontrolled. */
  readonly defaultValues = input<Partial<MagicIngestionValues>>({});
  /** Sources offered in the source selector. */
  readonly availableSources = input<readonly MagicIngestionSource[]>(INGESTION_SOURCES);
  /** Renders the LLM toggle. */
  readonly showLlmToggle = input<boolean>(true);
  /** Enables the LLM toggle; otherwise it is disabled with a hint. */
  readonly llmAvailable = input<boolean>(false);
  /** Job progress; locks the form and shows the stage tracker. */
  readonly progress = input<MagicIngestionProgress | undefined>(undefined);
  /** Validation errors. */
  readonly errors = input<MagicIngestionErrors | undefined>(undefined);
  /** Label of the submit button. */
  readonly submitLabel = input<string>('Start ingestion');
  /** Label of the reset button shown once the job ends. */
  readonly resetLabel = input<string>('Ingest another topic');
  /** Applies raised card styling. */
  readonly elevated = input<boolean>(false);
  /** Semantic color intent. */
  readonly color = input<ColorIntent>('primary');
  /** Density preset. */
  readonly size = input<AtomicSize>('md');
  /** Disables every control. */
  readonly disabled = input<boolean>(false);
  /** Shows a submitting state. */
  readonly loading = input<boolean>(false);

  /** Emits the full values whenever a field changes. */
  readonly valuesChange = output<MagicIngestionValues>();
  /** Emits the submitted values, keeping only the fields the source uses. */
  readonly submitted = output<MagicIngestionValues>();
  /** Emits when the reset button is activated after a job ends. */
  readonly resetRequested = output<void>();

  private readonly internalValues = signal<Partial<MagicIngestionValues>>({});

  /** Effective form values. */
  readonly currentValues = computed<MagicIngestionValues>(() => ({
    title: '',
    source: this.availableSources()[0] ?? 'wikipedia',
    query: '',
    content: '',
    useLlm: false,
    ...this.defaultValues(),
    ...this.internalValues(),
    ...(this.values() ?? {}),
  }));

  /** True when the selected source takes a query (article title or URL). */
  readonly usesQuery = computed(() => QUERY_SOURCES.has(this.currentValues().source));

  /** True while a job is queued or running. */
  readonly jobActive = computed(() => {
    const stage = this.progress()?.stage;
    return stage !== undefined && stage !== 'ready' && stage !== 'failed';
  });

  /** True once a job has finished or failed. */
  readonly jobEnded = computed(() => {
    const stage = this.progress()?.stage;
    return stage === 'ready' || stage === 'failed';
  });

  /** True when form controls are locked. */
  readonly locked = computed(
    () => this.disabled() || this.loading() || this.progress() !== undefined,
  );

  /** True when the form has everything the selected source needs. */
  readonly canSubmit = computed(() => {
    const values = this.currentValues();
    const body = this.usesQuery() ? values.query : values.content;
    return !this.locked() && values.title.trim().length > 0 && (body ?? '').trim().length > 0;
  });

  protected readonly sourceOptions = computed<SelectOption<MagicIngestionSource>[]>(() =>
    this.availableSources().map((source) => ({
      value: source,
      label: INGESTION_SOURCE_LABELS[source],
    })),
  );

  protected readonly queryLabel = computed(() =>
    this.currentValues().source === 'wikipedia' ? 'Wikipedia article title' : 'Document URL',
  );

  protected readonly stages = computed(() => {
    const stage = this.progress()?.stage;
    const currentIndex = stage === undefined || stage === 'failed' ? -1 : TRACKED_STAGES.indexOf(stage);
    return TRACKED_STAGES.map((id, index) => ({
      id,
      label: STAGE_LABELS[id],
      state: (index < currentIndex || stage === 'ready'
        ? 'done'
        : index === currentIndex
          ? 'current'
          : 'upcoming') as MagicIngestionStageState,
    }));
  });

  protected readonly hostClasses = computed(() =>
    [
      'magic-topic-ingestion-panel',
      `magic-topic-ingestion-panel--size-${this.size()}`,
      `magic-topic-ingestion-panel--color-${this.color()}`,
      this.progress() ? `magic-topic-ingestion-panel--stage-${this.progress()?.stage}` : '',
      this.disabled() ? 'magic-topic-ingestion-panel--disabled' : '',
      this.loading() ? 'magic-topic-ingestion-panel--loading' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Label of a pipeline stage. */
  stageLabel(stage: MagicIngestionStage): string {
    return STAGE_LABELS[stage];
  }

  protected updateField<K extends keyof MagicIngestionValues>(
    key: K,
    value: MagicIngestionValues[K],
  ): void {
    if (this.locked()) {
      return;
    }
    this.internalValues.update((current) => ({ ...current, [key]: value }));
    this.valuesChange.emit({ ...this.currentValues(), [key]: value });
  }

  protected updateSource(value: unknown): void {
    if (typeof value === 'string' && (INGESTION_SOURCES as readonly string[]).includes(value)) {
      this.updateField('source', value as MagicIngestionSource);
    }
  }

  protected updateContent(event: Event): void {
    this.updateField('content', (event.target as HTMLTextAreaElement).value);
  }

  protected handleSubmit(event?: Event): void {
    event?.preventDefault();
    if (!this.canSubmit()) {
      return;
    }
    const { title, source, query, content, useLlm } = this.currentValues();
    const payload: MagicIngestionValues = { title: title.trim(), source };
    if (this.usesQuery()) {
      payload.query = (query ?? '').trim();
    } else {
      payload.content = content ?? '';
    }
    if (this.showLlmToggle() && this.llmAvailable()) {
      payload.useLlm = Boolean(useLlm);
    }
    this.submitted.emit(payload);
  }

  protected handleReset(): void {
    if (this.disabled() || !this.jobEnded()) {
      return;
    }
    this.internalValues.set({});
    this.resetRequested.emit();
  }
}
