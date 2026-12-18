import { DestroyRef, InjectionToken, inject, signal, type Signal } from '@angular/core';
import type { IReflectiveLearningService } from '@mono-magic/data-access-ts-interfaces';
import { ReflectiveLearningApiClient } from '@mono-magic/data-access-ts-reflective-api';
import type { ReadableState } from '@mono-magic/features-ts-reflective-learning';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { fetchEventSource } from './fetch-event-source';

/** Reflective Learning service; the REST + SSE API client authenticated with the Supabase session. */
export const REFLECTIVE_SERVICE = new InjectionToken<IReflectiveLearningService>('REFLECTIVE_SERVICE', {
  providedIn: 'root',
  factory: () => {
    const auth = inject(AuthService);
    return new ReflectiveLearningApiClient({
      baseUrl: environment.apiBaseUrl,
      getAuthToken: () => auth.accessToken(),
      eventSourceFactory: (url, headers) => fetchEventSource(url, headers),
    });
  },
});

/**
 * Mirrors a framework-agnostic controller's state into a signal for the
 * lifetime of the calling component.
 */
export function stateSignal<S>(controller: ReadableState<S>): Signal<S> {
  const state = signal(controller.getState());
  inject(DestroyRef).onDestroy(controller.subscribe((next) => state.set(next)));
  return state.asReadonly();
}
