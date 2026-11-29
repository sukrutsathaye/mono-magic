import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicDataTableComponent`. */
@Component({
  selector: 'magic-data-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
  template: `<span>{{ label() }}</span>`,
})
export class MagicDataTableComponent {
  readonly label = input<string>('MagicDataTable');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
