import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicSubjectiveQuizRunnerComponent`. */
@Component({
  selector: 'magic-subjective-quiz-runner',
  standalone: true,
  templateUrl: './subjective-quiz-runner.component.html',
  styleUrl: './subjective-quiz-runner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicSubjectiveQuizRunnerComponent {
  readonly label = input<string>('MagicSubjectiveQuizRunner');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
