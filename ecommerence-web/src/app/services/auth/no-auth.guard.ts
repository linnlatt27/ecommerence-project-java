import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserStorageService } from '../storage/user-storage.service';

// Prevents logged-in users from accessing login/signup pages
export const noAuthGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  if (UserStorageService.isAdminLoggedIn()) {
    router.navigateByUrl('/admin/dashboard');
    return false;
  }

  if (UserStorageService.isCustomerLoggedIn()) {
    router.navigateByUrl('/customer/dashboard');
    return false;
  }

  // Not logged in — allow access to login/signup
  return true;
};
