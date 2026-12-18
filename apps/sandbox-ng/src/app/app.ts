import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MagicButtonComponent } from '@mono-magic/ng-mat';

/**
 * Root shell component for `apps/sandbox-ng`, providing route links
 * (`/atoms`, `/molecules`, `/theme`) and a quick Light/Dark Material 3 toggle.
 */
@Component({
  imports: [MagicButtonComponent, RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly title = 'Mono Magic Angular Sandbox';
  readonly darkMode = signal(false);

  toggleDarkMode(): void {
    const next = !this.darkMode();
    this.darkMode.set(next);
    document.documentElement.style.colorScheme = next ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark-theme', next);
    document.documentElement.classList.toggle('light-theme', !next);
  }
}
