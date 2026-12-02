import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicTopicLibraryComponent`. */
@Component({
  selector: 'magic-topic-library',
  standalone: true,
  templateUrl: './topic-library.component.html',
  styleUrl: './topic-library.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicTopicLibraryComponent {
  readonly label = input<string>('MagicTopicLibrary');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
