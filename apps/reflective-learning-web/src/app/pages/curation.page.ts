import { ChangeDetectionStrategy, Component, inject, type OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CurationController } from '@mono-magic/features-ts-reflective-learning';
import { MagicCurationWorkspaceTemplateComponent } from '@mono-magic/ng-mat';
import { REFLECTIVE_SERVICE, stateSignal } from '../core/reflective.providers';

/** Teacher review of a topic's extracted keywords and generated free-text questions. */
@Component({
  selector: 'rl-curation-page',
  imports: [MagicCurationWorkspaceTemplateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <magic-curation-workspace-template
      testId="curation"
      [topicTitle]="title"
      subtitle="Approve the keywords quizzes may use and the questions students see."
      [availableTabs]="['keywords', 'questions']"
      [keywords]="{
        keywords: state().keywords,
        currentIndex: state().keywordIndex,
        loading: state().loading,
        emptyMessage: state().error ?? 'No keywords to review.',
      }"
      [questions]="{
        questions: state().questions,
        savingIds: state().savingIds,
        searchable: true,
        loading: state().loading,
        emptyMessage: state().error ?? 'No questions generated yet.',
      }"
      (back)="router.navigate(['/library'])"
      (keywordDecision)="curation.decideKeyword($event.keywordId, $event.decision)"
      (keywordIndexChange)="curation.setKeywordIndex($event)"
      (questionApprovalChange)="curation.setQuestionApproval($event.questionId, $event.approved)"
      (questionPromptSave)="curation.saveQuestionPrompt($event.questionId, $event.prompt)"
    />
  `,
})
export class CurationPage implements OnInit {
  protected readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly curation = new CurationController(inject(REFLECTIVE_SERVICE));
  protected readonly state = stateSignal(this.curation);
  protected readonly title = this.route.snapshot.queryParamMap.get('title') ?? 'Topic';

  ngOnInit(): void {
    void this.curation.load(this.route.snapshot.paramMap.get('topicId') ?? '');
  }
}
