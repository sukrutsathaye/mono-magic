import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

/** Lets signed-in users through; sends others to `/login` with a return URL. */
export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  await auth.ready;
  return auth.signedIn() ? true : inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Lets teachers and admins through; sends students to the library. */
export const curatorGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  await auth.ready;
  if (!auth.signedIn()) {
    return inject(Router).createUrlTree(['/login']);
  }
  return auth.canCurate() ? true : inject(Router).createUrlTree(['/library']);
};

/** Sends already signed-in users from `/login` to the library. */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  await auth.ready;
  return auth.signedIn() ? inject(Router).createUrlTree(['/library']) : true;
};
