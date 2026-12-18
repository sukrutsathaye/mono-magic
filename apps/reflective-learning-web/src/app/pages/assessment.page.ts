import { ChangeDetectionStrategy, Component, computed, inject, signal, type OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import type { MagicAssessmentMode, MagicQuizResultItem } from '@mono-magic/atomic-design-interfaces';
import { McqQuizController, SubjectiveQuizController } from '@mono-magic/features-ts-reflective-learning';
import { MagicAssessmentTemplateComponent } from '@mono-magic/ng-mat';
import { REFLECTIVE_SERVICE, stateSignal } from '../core/reflective.providers';
import { CHAPTER_SIZE } from './reader.page';

/**
 * Quiz on everything read so far: multiple choice (every unseen question unless a
 * count was picked) or free text, then the result summary, whose missed answers
 * link back to their paragraph.
 */
@Component({
  selector: 'rl-assessment-page',
  imports: [MagicAssessmentTemplateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <magic-assessment-template
      testId="assessment"
      [topicTitle]="title"
      [chapterLabel]="'Chapter ' + (chapter + 1)"
      backLabel="Back to reading"
      [mode]="mode()"
      [mcq]="{
        questions: mcq().questions,
        questionIndex: mcq().questionIndex,
        answers: mcq().answers,
        feedback: mcq().result ? mcq().feedback : undefined,
        loading: mcq().loading || mcq().submitting,
        errorMessage: mcq().error,
        emptyMessage: 'No questions for this chapter yet.',
      }"
      [subjective]="{
        questionNumber: subjective().questionIndex + 1,
        totalQuestions: subjective().questions.length,
        prompt: subjective().current?.prompt ?? (subjective().loading ? 'Loading…' : 'No questions for this topic yet.'),
        keyword: subjective().current?.keyword,
        answer: subjective().answer,
        grade: subjective().grade,
        loading: subjective().grading,
        disabled: !subjective().current,
        errorMessage: subjective().error,
        allowRetry: true,
      }"
      [result]="{
        kind: kind,
        correctCount: score().correctCount,
        totalCount: score().totalCount,
        items: score().items,
        showRetry: true,
        retryLabel: kind === 'mcq' ? 'New questions' : 'Try again',
        showContinue: true,
        continueLabel: 'Keep reading',
        reviewSourceLabel: 'Reread paragraph',
      }"
      (back)="backToReader()"
      (mcqAnswerChange)="quiz.answer($event.questionId, $event.optionId)"
      (mcqQuestionChange)="quiz.setQuestionIndex($event)"
      (mcqSubmitted)="quiz.submit()"
      (mcqFinished)="showResult.set(true)"
      (subjectiveAnswerChange)="freeText.setAnswer($event)"
      (subjectiveSubmitted)="onSubjectiveSubmit($event)"
      (subjectiveNext)="freeText.next()"
      (subjectiveRetry)="freeText.retry()"
      (resultReviewSource)="reviewSource($event)"
      (resultRetry)="restart()"
      (resultContinue)="backToReader()"
    />
  `,
})
export class AssessmentPage implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(REFLECTIVE_SERVICE);
  private readonly params = this.route.snapshot.queryParamMap;

  protected readonly topicId = this.route.snapshot.paramMap.get('topicId') ?? '';
  protected readonly kind = this.params.get('kind') === 'subjective' ? 'subjective' : 'mcq';
  protected readonly title = this.params.get('title') ?? 'Topic';
  protected readonly chapter = Number(this.params.get('chapter') ?? 0) || 0;
  private readonly maxParagraphIndex = Number(this.params.get('max') ?? 0) || 0;
  /** Questions to draw; `undefined` asks for every unseen question. */
  private readonly count = Number(this.params.get('count')) || undefined;
  /** Chapter to continue with after the quiz (set when it was taken at the end of a chapter). */
  private readonly nextChapter = this.params.has('next') ? Number(this.params.get('next')) || 0 : undefined;

  protected readonly quiz = new McqQuizController(this.service);
  protected readonly freeText = new SubjectiveQuizController(this.service);
  protected readonly mcq = stateSignal(this.quiz);
  protected readonly subjective = stateSignal(this.freeText);
  protected readonly showResult = signal(false);

  protected readonly mode = computed<MagicAssessmentMode>(() => {
    if (this.kind === 'subjective') {
      return this.subjective().finished && this.subjective().questions.length > 0 ? 'result' : 'subjective';
    }
    return this.showResult() && this.mcq().result ? 'result' : 'mcq';
  });

  protected readonly score = computed(() =>
    this.kind === 'subjective'
      ? this.subjective().result
      : (this.mcq().result ?? { correctCount: 0, totalCount: 0, scorePercent: 0, items: [] }),
  );

  ngOnInit(): void {
    this.restart();
  }

  protected restart(): void {
    this.showResult.set(false);
    if (this.kind === 'subjective') {
      void this.freeText.load(this.topicId);
    } else {
      void this.quiz.start(this.topicId, this.maxParagraphIndex, this.count);
    }
  }

  protected onSubjectiveSubmit(answer: string): void {
    this.freeText.setAnswer(answer);
    void this.freeText.submit();
  }

  protected backToReader(): void {
    void this.router.navigate(['/topics', this.topicId, 'read'], {
      queryParams: { title: this.title, chapter: this.nextChapter ?? this.chapter },
    });
  }

  /** Opens the reader on the paragraph a missed question came from. */
  protected reviewSource(item: MagicQuizResultItem): void {
    const focus = item.sourceParagraphIndex;
    if (focus === undefined) {
      return;
    }
    void this.router.navigate(['/topics', this.topicId, 'read'], {
      queryParams: { title: this.title, chapter: Math.floor(focus / CHAPTER_SIZE), focus },
    });
  }
}
