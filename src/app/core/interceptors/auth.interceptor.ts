// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../services/auth';
import { ToastService } from '../../shared/ui/toast/toast.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const toast = inject(ToastService);

  const token = auth.getToken();
  const cloned = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(cloned).pipe(
    catchError((err: HttpErrorResponse) => {
      // Logout silencioso: cualquier 401 fuera de endpoints públicos de auth
      // (login/register/me) = sesión expirada.
      const isAuthEndpoint =
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/register') ||
        req.url.includes('/auth/me');
      if (err.status === 401 && !isAuthEndpoint && auth.isLoggedIn()) {
        toast.warning('Sesión expirada', 'Por favor, vuelve a iniciar sesión.');
        auth.logout();
      }
      return throwError(() => err);
    }),
  );
};