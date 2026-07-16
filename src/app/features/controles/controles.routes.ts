import { Routes } from '@angular/router';

export default [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/controles-list/controles-list'),
  },
] satisfies Routes;