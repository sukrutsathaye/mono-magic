import { ChangeDetectionStrategy, Component, inject, signal, type OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import type { MagicQuizLaunchRequest } from '@mono-magic/atomic-design-interfaces';
import { StudyReaderController } from '@mono-magic/features-ts-reflective-learning';
import { MagicStudyReaderTemplateComponent } from '@mono-magic/ng-mat';
import { REFLECTIVE_SERVICE, stateSignal } from '../core/reflective.providers';

/** Most MCQ questions offered per chapter quiz. */
const MAX_MCQ = 10;

/** Chapter reader with quiz launchers for the chapter just read. */
@Component({
  selector: 'rl-reader-page',
  imports: [MagicStudyReaderTemplateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <magic-study-reader-template
      testId="reader"
      [reader]="{
        topicTitle: state().topicTitle,
        chapterTitle: state().chapterTitle,
        chapterIndex: state().chapterIndex,
        totalChapters: state().totalChapters,
        paragraphs: state().paragraphs,
        chaptersReadCount: state().chaptersReadCount,
        canGoPrevious: state().canGoPrevious,
        canGoNext: state().canGoNext,
        loading: state().loading,
        errorMessage: state().error,
      }"
      [chapters]="state().chapters"
      [availableMcqCount]="mcqAvailable()"
      [availableSubjectiveCount]="subjectiveAvailable()"
      (back)="router.navigate(['/library'])"
      (chapterChange)="onChapter($event)"
      (startQuiz)="onStartQuiz($event)"
      (retry)="reader.goToChapter(state().chapterIndex)"
    />
  `,
})
export class ReaderPage implements OnInit {
  protected readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(REFLECTIVE_SERVICE);
  protected readonly reader = new StudyReaderController(this.service);
  protected readonly state = stateSignal(this.reader);
  protected readonly mcqAvailable = signal(MAX_MCQ);
  protected readonly subjectiveAvailable = signal(0);

  private get topicId(): string {
    return this.route.snapshot.paramMap.get('topicId') ?? '';
  }

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    void this.reader.open(this.topicId, params.get('title') ?? 'Topic', Number(params.get('chapter') ?? 0) || 0);
    void this.service.listSubjectiveQuestions(this.topicId).then((result) => {
      if (result.ok) {
        this.subjectiveAvailable.set(result.value.length);
      }
    });
  }

  protected onChapter(index: number): void {
    if (index > this.state().chapterIndex) {
      this.reader.markRead();
    }
    void this.reader.goToChapter(index);
  }

  protected onStartQuiz(request: MagicQuizLaunchRequest): void {
    this.reader.markRead();
    const { topicTitle, maxParagraphIndex, chapterIndex } = this.state();
    void this.router.navigate(['/topics', this.topicId, 'quiz'], {
      queryParams: {
        kind: request.kind,
        title: topicTitle,
        chapter: chapterIndex,
        max: maxParagraphIndex,
        count: request.questionCount ?? 5,
      },
    });
  }
}
