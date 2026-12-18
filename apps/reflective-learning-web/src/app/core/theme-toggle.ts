import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MagicButtonComponent } from '@mono-magic/ng-mat';
import { ThemeService } from './theme.service';

/**
 * Floating button that switches between the light and dark theme. It shows the
 * icon of the theme it switches to, and its label says so for screen readers.
 */
@Component({
  selector: 'rl-theme-toggle',
  imports: [MagicButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <magic-button
      testId="theme-toggle"
      kind="icon"
      variant="tonal"
      color="secondary"
      [leadingIcon]="icon()"
      [ariaLabel]="label()"
      [attr.title]="label()"
      (clicked)="theme.toggle()"
    />
  `,
  styles: `
    :host {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 10;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 999px;
      background: var(--mat-sys-secondary-container);
      --magic-intent: var(--mat-sys-on-secondary-container);
      --mat-icon-button-icon-color: var(--mat-sys-on-secondary-container);
      box-shadow: var(--rl-shadow-card);
    }
  `,
})
export class ThemeToggle {
  /** Shared theme state. */
  protected readonly theme = inject(ThemeService);

  /** Theme the button switches to. */
  private readonly next = computed(() => (this.theme.theme() === 'dark' ? 'light' : 'dark'));

  /** Material icon for the theme the button switches to. */
  protected readonly icon = computed(() => (this.next() === 'dark' ? 'dark_mode' : 'light_mode'));

  /** Accessible name, such as "Switch to dark theme". */
  protected readonly label = computed(() => `Switch to ${this.next()} theme`);
}
