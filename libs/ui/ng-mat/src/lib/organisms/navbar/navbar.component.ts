import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicNavbarComponent`. */
@Component({
  selector: 'magic-navbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
  template: `<span>{{ label() }}</span>`,
})
export class MagicNavbarComponent {
  readonly label = input<string>('MagicNavbar');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
