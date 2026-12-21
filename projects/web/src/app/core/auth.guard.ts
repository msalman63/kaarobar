import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from 'shared';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.ensureInitialized();

  if (auth.user()) {
    return true;
  }

  return router.createUrlTree(['/auth'], { queryParams: { tab: 'signin' } });
};
