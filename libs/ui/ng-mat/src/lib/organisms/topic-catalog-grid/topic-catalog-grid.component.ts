import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicTopicCatalogGridComponent`. */
@Component({
  selector: 'magic-topic-catalog-grid',
  standalone: true,
  templateUrl: './topic-catalog-grid.component.html',
  styleUrl: './topic-catalog-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicTopicCatalogGridComponent {
  readonly label = input<string>('MagicTopicCatalogGrid');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
