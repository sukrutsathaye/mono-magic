import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicChapterReaderComponent`. */
@Component({
  selector: 'magic-chapter-reader',
  standalone: true,
  templateUrl: './chapter-reader.component.html',
  styleUrl: './chapter-reader.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicChapterReaderComponent {
  readonly label = input<string>('MagicChapterReader');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
