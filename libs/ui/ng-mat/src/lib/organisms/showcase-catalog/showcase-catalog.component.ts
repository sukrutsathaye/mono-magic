import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicShowcaseCatalogComponent`. */
@Component({
  selector: 'magic-showcase-catalog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
  template: `<span>{{ label() }}</span>`,
})
export class MagicShowcaseCatalogComponent {
  readonly label = input<string>('MagicShowcaseCatalog');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
