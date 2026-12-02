import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicAssessmentComponent`. */
@Component({
  selector: 'magic-assessment',
  standalone: true,
  templateUrl: './assessment.component.html',
  styleUrl: './assessment.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicAssessmentComponent {
  readonly label = input<string>('MagicAssessment');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
