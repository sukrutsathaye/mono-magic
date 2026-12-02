import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicStudyReaderComponent`. */
@Component({
  selector: 'magic-study-reader',
  standalone: true,
  templateUrl: './study-reader.component.html',
  styleUrl: './study-reader.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicStudyReaderComponent {
  readonly label = input<string>('MagicStudyReader');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
