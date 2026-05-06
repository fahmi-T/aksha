import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Check if logged in and if user has admin role
  const isLoggedIn = authService.isLoggedIn();
  const isAdmin = authService.isAdmin();

  if (!isLoggedIn || !isAdmin) {
    // If not admin, redirect to user home or login
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
  
  return true;
};
