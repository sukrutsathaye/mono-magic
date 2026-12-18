import { Component, signal } from '@angular/core';
import {
  MagicAlertComponent,
  MagicAvatarComponent,
  MagicCardComponent,
  MagicRatingComponent,
  MagicSearchBarComponent,
} from '@mono-magic/ng-mat';

/**
 * Interactive kitchen-sink route showcasing `@mono-magic/ng-mat` Molecules.
 */
@Component({
  selector: 'app-molecules-playground',
  imports: [
    MagicAlertComponent,
    MagicAvatarComponent,
    MagicCardComponent,
    MagicRatingComponent,
    MagicSearchBarComponent,
  ],
  template: `
    <section class="playground" data-testid="ng-molecules-playground">
      <h2>Molecules Playground (&#64;mono-magic/ng-mat)</h2>

      <magic-search-bar
        [query]="query()"
        placeholder="Search molecules..."
        (queryChange)="query.set($event)"
      />

      @if (alertVisible()) {
        <magic-alert
          severity="info"
          title="Angular 22 Standalone Sandbox"
          message="All molecules below are imported directly from @mono-magic/ng-mat."
          [dismissible]="true"
          (dismissed)="dismissAlert()"
        />
      }

      <magic-card
        title="Material 3 Card"
        [subtitle]="query() ? 'Filter: ' + query() : 'Composing MagicAvatar & MagicRating'"
        appearance="outlined"
      >
        <div class="card-body">
          <div class="row">
            <magic-avatar name="Sukrut Sathaye" status="online" />
            <span>Rating: {{ rating() }}/5</span>
          </div>
          <magic-rating
            [value]="rating()"
            [max]="5"
            (valueChange)="rating.set($event ?? 0)"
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
      .card-body {
        display: grid;
        gap: 0.75rem;
        padding-top: 0.5rem;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }
    `,
  ],
})
export class MoleculesPlaygroundComponent {
  readonly query = signal('');
  readonly rating = signal(4);
  readonly alertVisible = signal(true);

  dismissAlert(): void {
    this.alertVisible.set(false);
  }
}
