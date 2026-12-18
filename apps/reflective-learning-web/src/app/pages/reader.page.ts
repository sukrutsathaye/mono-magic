import { ChangeDetectionStrategy, Component, computed, inject, signal, type OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import type { MagicQuizLaunchRequest } from '@mono-magic/atomic-design-interfaces';
import { StudyReaderController } from '@mono-magic/features-ts-reflective-learning';
import { MagicStudyReaderTemplateComponent } from '@mono-magic/ng-mat';
import { REFLECTIVE_SERVICE, stateSignal } from '../core/reflective.providers';

/** Paragraphs per chapter; matches the service's default chapter page size. */
export const CHAPTER_SIZE = 10;

/**
 * Chapter reader. Finishing a chapter (Next, or Finish on the last one) saves
 * it as completed and opens a quiz prompt on everything read so far; the
 * Practice button opens the same launcher on demand.
 */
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
        canGoNext: state().totalChapters > 0,
        nextLabel: state().canGoNext ? 'Next' : 'Finish',
        focusParagraphIndex: focusParagraph(),
        loading: state().loading,
        errorMessage: state().error,
      }"
      [chapters]="state().chapters"
      [progress]="state().progress"
      [availableMcqCount]="state().mcqAvailable"
      [availableSubjectiveCount]="subjectiveAvailable()"
      [quizPromptOpen]="promptOpen()"
      [quizPromptDismissLabel]="state().canGoNext ? 'Keep reading' : 'Close'"
      (back)="router.navigate(['/library'])"
      (chapterChange)="onChapter($event)"
      (startQuiz)="onStartQuiz($event)"
      (quizPromptDismiss)="onPromptDismiss()"
      (retry)="reader.goToChapter(state().chapterIndex)"
    />
  `,
})
export class ReaderPage implements OnInit {
  protected readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(REFLECTIVE_SERVICE);
  protected readonly reader = new StudyReaderController(this.service, { pageSize: CHAPTER_SIZE });
  protected readonly state = stateSignal(this.reader);
  protected readonly subjectiveAvailable = signal(0);
  /** True while the end-of-chapter quiz prompt is showing. */
  protected readonly promptOpen = signal(false);
  private readonly focus = signal<number | undefined>(undefined);
  /** Paragraph to emphasise, only while its chapter is open. */
  protected readonly focusParagraph = computed(() => {
    const index = this.focus();
    return index !== undefined && Math.floor(index / CHAPTER_SIZE) === this.state().chapterIndex ? index : undefined;
  });

  private get topicId(): string {
    return this.route.snapshot.paramMap.get('topicId') ?? '';
  }

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const focus = params.get('focus');
    const focusIndex = focus === null ? NaN : Number(focus);
    if (Number.isInteger(focusIndex) && focusIndex >= 0) {
      this.focus.set(focusIndex);
    }
    const chapter = Number.isInteger(focusIndex) && focusIndex >= 0
      ? Math.floor(focusIndex / CHAPTER_SIZE)
      : Number(params.get('chapter') ?? 0) || 0;
    void this.reader.open(this.topicId, params.get('title') ?? 'Topic', chapter);
    void this.service.listSubjectiveQuestions(this.topicId).then((result) => {
      if (result.ok) {
        this.subjectiveAvailable.set(result.value.length);
      }
    });
  }

  /** Next (or Finish) completes the chapter and prompts for a quiz; other jumps just navigate. */
  protected async onChapter(index: number): Promise<void> {
    const { chapterIndex } = this.state();
    if (index !== chapterIndex + 1) {
      void this.reader.goToChapter(index);
      return;
    }
    await this.reader.markRead();
    await this.reader.refresh();
    const { mcqAvailable, canGoNext } = this.state();
    if (mcqAvailable > 0 || this.subjectiveAvailable() > 0 || !canGoNext) {
      this.promptOpen.set(true);
    } else {
      void this.reader.next();
    }
  }

  protected onPromptDismiss(): void {
    this.promptOpen.set(false);
    if (this.state().canGoNext) {
      void this.reader.goToChapter(this.state().chapterIndex + 1);
    }
  }

  protected onStartQuiz(request: MagicQuizLaunchRequest): void {
    const fromPrompt = this.promptOpen();
    this.promptOpen.set(false);
    void this.reader.markRead();
    const { topicTitle, maxParagraphIndex, chapterIndex, mcqAvailable, canGoNext } = this.state();
    const count = request.questionCount;
    void this.router.navigate(['/topics', this.topicId, 'quiz'], {
      queryParams: {
        kind: request.kind,
        title: topicTitle,
        chapter: chapterIndex,
        max: maxParagraphIndex,
        // Omitting the count asks for every unseen question read so far.
        count: count !== undefined && count < mcqAvailable ? count : undefined,
        next: fromPrompt && canGoNext ? chapterIndex + 1 : undefined,
      },
    });
  }
}
