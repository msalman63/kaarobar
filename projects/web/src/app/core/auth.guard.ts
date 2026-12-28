import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from 'shared';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.ensureInitialized();

  if (auth.user() && auth.currentShop()) {
    return true;
  }

  if (auth.user() && !auth.currentShop()) {
    return router.createUrlTree(['/auth'], { queryParams: { tab: 'signup' } });
  }

  return router.createUrlTree(['/auth'], { queryParams: { tab: 'signin' } });
};
