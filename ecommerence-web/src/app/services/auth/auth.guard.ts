import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserStorageService } from '../storage/user-storage.service';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  if (UserStorageService.isAdminLoggedIn() || UserStorageService.isCustomerLoggedIn()) {
    return true;
  }

  // Not logged in — redirect to login
  router.navigateByUrl('/login');
  return false;
};
