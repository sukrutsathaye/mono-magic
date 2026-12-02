import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicKeywordCurationDeckComponent`. */
@Component({
  selector: 'magic-keyword-curation-deck',
  standalone: true,
  templateUrl: './keyword-curation-deck.component.html',
  styleUrl: './keyword-curation-deck.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicKeywordCurationDeckComponent {
  readonly label = input<string>('MagicKeywordCurationDeck');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
