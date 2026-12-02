import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicQuizResultSummaryComponent`. */
@Component({
  selector: 'magic-quiz-result-summary',
  standalone: true,
  templateUrl: './quiz-result-summary.component.html',
  styleUrl: './quiz-result-summary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicQuizResultSummaryComponent {
  readonly label = input<string>('MagicQuizResultSummary');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
