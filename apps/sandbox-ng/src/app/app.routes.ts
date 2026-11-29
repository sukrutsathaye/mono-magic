import { Route } from '@angular/router';
import { AtomsPlaygroundComponent } from './pages/atoms-playground.component';
import { MoleculesPlaygroundComponent } from './pages/molecules-playground.component';
import { ThemeSettingsComponent } from './pages/theme-settings.component';

/**
 * Standalone routes for the Angular 22 Material 3 sandbox app.
 */
export const appRoutes: Route[] = [
  { path: '', redirectTo: 'atoms', pathMatch: 'full' },
  { path: 'atoms', component: AtomsPlaygroundComponent },
  { path: 'molecules', component: MoleculesPlaygroundComponent },
  { path: 'theme', component: ThemeSettingsComponent },
];
