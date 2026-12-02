import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicAuthFormComponent`. */
@Component({
  selector: 'magic-auth-form',
  standalone: true,
  templateUrl: './auth-form.component.html',
  styleUrl: './auth-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicAuthFormComponent {
  readonly label = input<string>('MagicAuthForm');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
