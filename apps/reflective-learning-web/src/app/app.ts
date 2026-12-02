import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Root shell: every page renders a full ng-mat template. */
@Component({
  imports: [RouterOutlet],
  selector: 'rl-root',
  template: '<router-outlet />',
})
export class App {}
