import { Routes } from '@angular/router';

export default [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/auditorias-list/auditorias-list'),
  },
] satisfies Routes;