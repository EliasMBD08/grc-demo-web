import { Routes } from '@angular/router';

export default [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/hallazgos-list/hallazgos-list'),
  },
] satisfies Routes;