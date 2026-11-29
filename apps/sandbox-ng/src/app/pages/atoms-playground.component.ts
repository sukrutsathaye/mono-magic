import { Component, signal } from '@angular/core';
import {
  MagicBadgeComponent,
  MagicButtonComponent,
  MagicCheckBoxComponent,
  MagicProgressIndicatorComponent,
  MagicSlideToggleComponent,
} from '@mono-magic/ng-mat';

/**
 * Interactive kitchen-sink route showcasing `@mono-magic/ng-mat` Atoms.
 */
@Component({
  selector: 'app-atoms-playground',
  imports: [
    MagicBadgeComponent,
    MagicButtonComponent,
    MagicCheckBoxComponent,
    MagicProgressIndicatorComponent,
    MagicSlideToggleComponent,
  ],
  template: `
    <section class="playground" data-testid="ng-atoms-playground">
      <h2>Atoms Playground (&#64;mono-magic/ng-mat)</h2>

      <div class="section">
        <h3>Buttons &amp; Badges ({{ tapCount() }} taps)</h3>
        <div class="row">
          <magic-button
            label="Primary Action"
            leadingIcon="touch_app"
            variant="filled"
            color="primary"
            (clicked)="increment()"
          />
          <magic-button
            label="Reset"
            leadingIcon="restart_alt"
            variant="outlined"
            color="secondary"
            (clicked)="reset()"
          />
          <magic-badge [content]="tapCount()" color="primary" />
        </div>
      </div>

      <div class="section">
        <h3>Selection &amp; Toggles</h3>
        <magic-check-box
          label="Enable Material 3 Tokens"
          [checked]="tokensEnabled()"
          (checkedChange)="tokensEnabled.set($event)"
        />
        <magic-slide-toggle
          [label]="telemetry() ? 'Live Telemetry: ON' : 'Live Telemetry: OFF'"
          [checked]="telemetry()"
          (checkedChange)="telemetry.set($event)"
        />
      </div>

      <div class="section">
        <h3>Progress Indicator</h3>
        <magic-progress-indicator
          mode="determinate"
          [value]="progressValue()"
          color="primary"
        />
      </div>
    </section>
  `,
  styles: [
    `
      .playground {
        display: grid;
        gap: 1.25rem;
      }
      .section {
        display: grid;
        gap: 0.75rem;
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.75rem;
      }
    `,
  ],
})
export class AtomsPlaygroundComponent {
  readonly tapCount = signal(0);
  readonly tokensEnabled = signal(true);
  readonly telemetry = signal(false);

  progressValue(): number {
    return Math.min(100, 25 + this.tapCount() * 15);
  }

  increment(): void {
    this.tapCount.update((count) => count + 1);
  }

  reset(): void {
    this.tapCount.set(0);
  }
}
