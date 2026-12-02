import { ChangeDetectionStrategy, Component, inject, type OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { IngestionController } from '@mono-magic/features-ts-reflective-learning';
import { MagicCurationWorkspaceTemplateComponent } from '@mono-magic/ng-mat';
import { REFLECTIVE_SERVICE, stateSignal } from '../core/reflective.providers';

/** Teacher form that ingests a new topic and follows the job until it is ready. */
@Component({
  selector: 'rl-ingest-page',
  imports: [MagicCurationWorkspaceTemplateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <magic-curation-workspace-template
      testId="ingest"
      topicTitle="Add a topic"
      subtitle="Import a Wikipedia article or paste text; keywords and questions are generated for review."
      [availableTabs]="['ingestion']"
      [ingestion]="{
        title: 'New topic',
        progress: state().progress,
        errors: state().errors,
        loading: state().loading,
        llmAvailable: false,
      }"
      (back)="router.navigate(['/library'])"
      (ingestionSubmitted)="ingestion.submit($event)"
      (ingestionReset)="ingestion.reset()"
    />
  `,
})
export class IngestPage implements OnDestroy {
  protected readonly router = inject(Router);
  protected readonly ingestion = new IngestionController(inject(REFLECTIVE_SERVICE));
  protected readonly state = stateSignal(this.ingestion);

  ngOnDestroy(): void {
    this.ingestion.dispose();
  }
}
