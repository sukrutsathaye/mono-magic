import { Component, signal } from '@angular/core';
import { MagicButtonComponent, MagicCardComponent } from '@mono-magic/ng-mat';

export type SandboxColorScheme = 'light' | 'dark';

/**
 * Interactive Material 3 Light/Dark theme control route for `apps/sandbox-ng`.
 */
@Component({
  selector: 'app-theme-settings',
  imports: [MagicButtonComponent, MagicCardComponent],
  template: `
    <section class="playground" data-testid="ng-theme-settings">
      <h2>Theme Settings</h2>
      <magic-card
        title="Material 3 Color Scheme"
        [subtitle]="'Active mode: ' + mode()"
        appearance="outlined"
      >
        <div class="row">
          <magic-button
            label="Light Theme"
            [variant]="mode() === 'light' ? 'filled' : 'outlined'"
            color="primary"
            (clicked)="setMode('light')"
          />
          <magic-button
            label="Dark Theme"
            [variant]="mode() === 'dark' ? 'filled' : 'outlined'"
            color="secondary"
            (clicked)="setMode('dark')"
          />
        </div>
      </magic-card>
    </section>
  `,
  styles: [
    `
      .playground {
        display: grid;
        gap: 1.25rem;
      }
      .row {
        display: flex;
        gap: 0.75rem;
        padding-top: 0.5rem;
      }
    `,
  ],
})
export class ThemeSettingsComponent {
  readonly mode = signal<SandboxColorScheme>('light');

  setMode(next: SandboxColorScheme): void {
    this.mode.set(next);
    document.documentElement.style.colorScheme = next;
    document.documentElement.classList.toggle('dark-theme', next === 'dark');
    document.documentElement.classList.toggle('light-theme', next !== 'dark');
  }
}
