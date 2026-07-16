import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login'),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register'),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout/main-layout/main-layout'),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard-page/dashboard-page'),
      },
      {
        path: 'riesgos',
        loadChildren: () => import('./features/riesgos/riesgos.routes'),
      },
      {
        path: 'controles',
        loadChildren: () => import('./features/controles/controles.routes'),
      },
      {
        path: 'auditorias',
        loadChildren: () => import('./features/auditorias/auditorias.routes'),
      },
      {
        path: 'hallazgos',
        loadChildren: () => import('./features/hallazgos/hallazgos.routes'),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];