import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

// Router is injected before awaiting: inject() only works synchronously in the guard's context.

/** Lets signed-in users through; sends others to `/login` with a return URL. */
export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.ready;
  return auth.signedIn() ? true : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Lets teachers and admins through; sends students to the library. */
export const curatorGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.ready;
  if (!auth.signedIn()) {
    return router.createUrlTree(['/login']);
  }
  return auth.canCurate() ? true : router.createUrlTree(['/library']);
};

/** Sends already signed-in users from `/login` to the library. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.ready;
  return auth.signedIn() ? router.createUrlTree(['/library']) : true;
};
