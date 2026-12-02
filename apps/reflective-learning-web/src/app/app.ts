import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggle } from './core/theme-toggle';

/** Root shell: every page renders a full ng-mat template, with the theme toggle floating above. */
@Component({
  imports: [RouterOutlet, ThemeToggle],
  selector: 'rl-root',
  template: '<router-outlet /><rl-theme-toggle />',
})
export class App {}
