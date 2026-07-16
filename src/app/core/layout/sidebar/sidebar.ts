// ng g c 'core/layout/sidebar'
import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavIcon } from './nav-icon';
import { LayoutState } from '../layout-state';
import { SidebarNav } from '../sidebar-nav';

@Component({
  selector: 'app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, NavIcon],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected layoutState = inject(LayoutState);
  protected nav = inject(SidebarNav);

  protected readonly expandidos = signal(new Set<string>());

  // Contrae todos los hijos cuando el sidebar se colapsa
  private readonly _collapseEffect = effect(() => {
    if (!this.layoutState.sidebarOpen()) {
      this.expandidos.set(new Set());
    }
  });

  protected toggleHijos(ruta: string): void {
    if (!this.layoutState.sidebarOpen()) return;
    this.expandidos.update((set) => {
      const next = new Set(set);
      next.has(ruta) ? next.delete(ruta) : next.add(ruta);
      return next;
    });
  }

  protected estaExpandido(ruta: string): boolean {
    return this.expandidos().has(ruta);
  }
}
