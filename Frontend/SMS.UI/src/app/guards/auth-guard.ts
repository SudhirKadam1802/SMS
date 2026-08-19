import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {

  const router = inject(Router);

  const token = localStorage.getItem('token');

  if (!token) {
    return router.createUrlTree(['/login']);
  }

  try {
    const payload = token.split('.')[1];
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(normalized));

    if (!decoded.exp || Date.now() >= decoded.exp * 1000) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      return router.createUrlTree(['/login']);
    }

    return true;
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    return router.createUrlTree(['/login']);
  }
};