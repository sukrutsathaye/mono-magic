import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { environment } from '../environments/environment';
import { appRoutes } from './app.routes';

const routerFeatures = environment.hashRouting
  ? [withComponentInputBinding(), withHashLocation()]
  : [withComponentInputBinding()];

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(appRoutes, ...routerFeatures)],
};
