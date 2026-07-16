// ng g s 'core/layout/sidebar-nav'
import { Service, signal } from '@angular/core';

export interface NavItem {
  label: string;
  icon: string;
  ruta: string;
  hijos?: NavItem[];
}

const DEFAULT_ITEMS: NavItem[] = [
  { label: 'Dashboard',  icon: 'home',                 ruta: '/dashboard' },
  { label: 'Riesgos',    icon: 'exclamation-triangle', ruta: '/riesgos' },
  { label: 'Controles',  icon: 'shield',               ruta: '/controles' },
  { label: 'Auditorías', icon: 'file-edit',            ruta: '/auditorias' },
  { label: 'Hallazgos',  icon: 'flag',                 ruta: '/hallazgos' },
];

@Service()
export class SidebarNav {
  readonly items = signal<NavItem[]>(DEFAULT_ITEMS);

  setItems(items: NavItem[]): void {
    this.items.set(items);
  }
}
