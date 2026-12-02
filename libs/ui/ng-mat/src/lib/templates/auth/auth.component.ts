import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicAuthComponent`. */
@Component({
  selector: 'magic-auth',
  standalone: true,
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicAuthComponent {
  readonly label = input<string>('MagicAuth');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
