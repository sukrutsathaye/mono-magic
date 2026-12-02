import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicSidebarComponent`. */
@Component({
  selector: 'magic-sidebar',
  standalone: true,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicSidebarComponent {
  readonly label = input<string>('MagicSidebar');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
