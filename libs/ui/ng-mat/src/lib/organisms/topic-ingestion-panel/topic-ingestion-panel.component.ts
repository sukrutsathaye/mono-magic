import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicTopicIngestionPanelComponent`. */
@Component({
  selector: 'magic-topic-ingestion-panel',
  standalone: true,
  templateUrl: './topic-ingestion-panel.component.html',
  styleUrl: './topic-ingestion-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicTopicIngestionPanelComponent {
  readonly label = input<string>('MagicTopicIngestionPanel');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
