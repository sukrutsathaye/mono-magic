import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Angular 22 Material 3 standalone implementation of `MagicNotificationFeedComponent`. */
@Component({
  selector: 'magic-notification-feed',
  standalone: true,
  templateUrl: './notification-feed.component.html',
  styleUrl: './notification-feed.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class MagicNotificationFeedComponent {
  readonly label = input<string>('MagicNotificationFeed');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
}
