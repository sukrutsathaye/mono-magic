import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicMcqQuizRunnerComponent`. */
@Component({
  selector: 'magic-mcq-quiz-runner',
  standalone: true,
  templateUrl: './mcq-quiz-runner.component.html',
  styleUrl: './mcq-quiz-runner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicMcqQuizRunnerComponent {
  readonly label = input<string>('MagicMcqQuizRunner');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
