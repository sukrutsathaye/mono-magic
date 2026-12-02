import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicCurationWorkspaceComponent`. */
@Component({
  selector: 'magic-curation-workspace',
  standalone: true,
  templateUrl: './curation-workspace.component.html',
  styleUrl: './curation-workspace.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicCurationWorkspaceComponent {
  readonly label = input<string>('MagicCurationWorkspace');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
