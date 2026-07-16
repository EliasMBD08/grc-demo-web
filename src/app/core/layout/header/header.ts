// ng g c 'core/layout/header'
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Auth } from '../../services/auth';
import { LayoutState } from '../layout-state';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
})
export class Header {
  private auth = inject(Auth);
  protected layoutState = inject(LayoutState);

  protected readonly nombre  = computed(() => this.auth.nombre() || this.auth.email());
  protected readonly email   = computed(() => this.auth.email());
  protected readonly inicial = computed(() => this.nombre().charAt(0).toUpperCase());
  protected readonly panelVisible = signal(false);

  protected togglePanel(): void {
    this.panelVisible.update((v) => !v);
  }

  protected cerrarPanel(): void {
    this.panelVisible.set(false);
  }

  protected logout(): void {
    this.auth.logout();
  }
}