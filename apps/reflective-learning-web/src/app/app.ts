import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggle } from './core/theme-toggle';

/**
 * Root shell: every page renders a full ng-mat template, with the theme toggle
 * floating above. The toggle is deferred so the ng-mat button stays out of the
 * initial bundle; the saved theme is already applied by `index.html`.
 */
@Component({
  imports: [RouterOutlet, ThemeToggle],
  selector: 'rl-root',
  template: '<router-outlet />@defer (on idle) {<rl-theme-toggle />}',
})
export class App {}
