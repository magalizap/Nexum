import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {
  // inject() only works before the first await
  const auth = inject(AuthService);
  const router = inject(Router);
  const session = await auth.getSession();
  return session ? true : router.createUrlTree(['/login']);
};
