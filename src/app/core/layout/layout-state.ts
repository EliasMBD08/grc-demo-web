// ng g s 'core/layout/layout-state'
import { Service, signal } from '@angular/core';

@Service()
export class LayoutState {
  readonly sidebarOpen = signal(true);

  toggleSidebar(): void {
    this.sidebarOpen.update((abierto) => !abierto);
  }
}
