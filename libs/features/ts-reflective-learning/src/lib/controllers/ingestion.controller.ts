import type {
  MagicIngestionErrors,
  MagicIngestionProgress,
  MagicIngestionValues,
} from '@mono-magic/atomic-design-interfaces';
import type {
  IReflectiveLearningService,
  IngestionProgressEvent,
} from '@mono-magic/data-access-ts-interfaces';
import { BaseController, type AsyncState } from '../core/controller.js';
import { toIngestTopicInput, toIngestionProgress } from '../mappers/reflective.mappers.js';

/** State of a topic ingestion job. */
export interface IngestionState extends AsyncState {
  /** Topic created by the job, once accepted. */
  readonly topicId?: string;
  /** Job progress for the ingestion panel; set once the job is accepted. */
  readonly progress?: MagicIngestionProgress;
  /** Errors for the ingestion panel (`form` holds service errors). */
  readonly errors?: MagicIngestionErrors;
}

/** Options of {@link IngestionController}. */
export interface IngestionControllerOptions {
  /** Called once when a job reaches `ready`, e.g. to refresh the library. */
  readonly onReady?: (topicId: string) => void;
}

const TERMINAL = new Set(['ready', 'failed']);

/**
 * Validates and submits a topic for ingestion, then follows the job through
 * its progress events until it is ready or fails.
 *
 * @example
 * ```ts
 * const ingestion = new IngestionController(service, { onReady: () => library.refresh() });
 * await ingestion.submit({ title: 'Black Hole', source: 'wikipedia', query: 'Black hole' });
 * ingestion.subscribe((s) => panel.progress = s.progress);
 * ```
 */
export class IngestionController extends BaseController<IngestionState> {
  private unsubscribe?: () => void;

  constructor(
    private readonly service: IReflectiveLearningService,
    private readonly options: IngestionControllerOptions = {},
  ) {
    super({ loading: false });
  }

  /** Validates `values`, starts the job and subscribes to its progress. */
  async submit(values: MagicIngestionValues): Promise<void> {
    if (this.getState().loading || this.getState().progress) {
      return;
    }
    const input = toIngestTopicInput(values);
    const errors = validate(input.title, input.queryOrUri ?? input.rawContent ?? '', input.queryOrUri !== undefined);
    if (errors) {
      this.store.set({ loading: false, errors });
      return;
    }
    this.store.set({ loading: true });
    const accepted = await this.latest('job', () => this.service.ingestTopic(input));
    if (!accepted) {
      return;
    }
    if (!accepted.ok) {
      this.store.set({ loading: false, error: accepted.error.message, errors: { form: accepted.error.message } });
      return;
    }
    const { topicId, status } = accepted.value;
    this.store.set({ loading: false, topicId, progress: { stage: status, percent: 0 } });
    if (TERMINAL.has(status)) {
      this.finish(topicId, status);
      return;
    }
    const subscription = await this.service.subscribeIngestionEvents(
      topicId,
      (event) => this.onEvent(event),
      (error) => {
        if (this.getState().topicId === topicId) {
          this.store.patch({ error: error.message });
        }
      },
    );
    const current = this.getState().topicId === topicId;
    if (!subscription.ok) {
      if (current) {
        this.store.patch({ error: subscription.error.message });
      }
      return;
    }
    // Close a stream the job no longer needs: reset meanwhile, or already finished.
    if (current && !TERMINAL.has(this.getState().progress?.stage ?? '')) {
      this.unsubscribe = subscription.value;
    } else {
      subscription.value();
    }
  }

  /** Stops following the job and clears the state for a new submission. */
  reset(): void {
    this.cancel('job');
    this.stopListening();
    this.store.set({ loading: false });
  }

  /** Stops following the job; call when the owning view is destroyed. */
  dispose(): void {
    this.cancel('job');
    this.stopListening();
  }

  private onEvent(event: IngestionProgressEvent): void {
    if (event.topicId !== this.getState().topicId) {
      return;
    }
    this.store.patch({ progress: toIngestionProgress(event) });
    if (TERMINAL.has(event.status)) {
      this.finish(event.topicId, event.status);
    }
  }

  private finish(topicId: string, status: string): void {
    this.stopListening();
    if (status === 'ready') {
      this.options.onReady?.(topicId);
    }
  }

  private stopListening(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }
}

function validate(title: string, body: string, usesQuery: boolean): MagicIngestionErrors | undefined {
  const errors: MagicIngestionErrors = {
    ...(title.length === 0 ? { title: 'Title is required' } : {}),
    ...(body.trim().length === 0
      ? usesQuery
        ? { query: 'Enter an article title or URL' }
        : { content: 'Paste the content to ingest' }
      : {}),
  };
  return Object.keys(errors).length > 0 ? errors : undefined;
}
