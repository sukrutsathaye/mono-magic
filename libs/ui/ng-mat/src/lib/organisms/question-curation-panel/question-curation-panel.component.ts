import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicQuestionCurationPanelComponent`. */
@Component({
  selector: 'magic-question-curation-panel',
  standalone: true,
  templateUrl: './question-curation-panel.component.html',
  styleUrl: './question-curation-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicQuestionCurationPanelComponent {
  readonly label = input<string>('MagicQuestionCurationPanel');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
