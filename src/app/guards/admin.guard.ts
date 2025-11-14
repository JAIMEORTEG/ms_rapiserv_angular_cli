import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard que protege las rutas de administración.
 * Solo permite el acceso a usuarios autenticados con rol 'admin'.
 * 
 * Si el usuario no está autenticado, redirige a /login.
 * Si el usuario está autenticado pero no es admin, redirige a /home.
 */
export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = localStorage.getItem('token');

  // Verificar autenticación
  if (!token || !authService.getIsAuthenticated()()) {
    router.navigate(['/login']);
    return false;
  }

  // Verificar rol de administrador
  if (!authService.isAdmin()) {
    router.navigate(['/home']);
    return false;
  }

  return true;
};

