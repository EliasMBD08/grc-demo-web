import { Routes } from '@angular/router';

export default [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/riesgos-list/riesgos-list'),
  },
] satisfies Routes;