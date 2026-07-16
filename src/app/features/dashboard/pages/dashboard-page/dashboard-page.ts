// src/app/features/dashboard/pages/dashboard-page/dashboard-page.ts
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { PIcon } from '@primeicons/angular/p-icon';
import { DashboardService } from '../../../../core/services/dashboard';
import {
  CATEGORIA_LABEL,
  NIVEL_RIESGO_CLASS,
  NIVEL_RIESGO_LABEL,
} from '../../../../core/models/riesgo.model';
import { SEVERIDAD_LABEL, ESTADO_HALLAZGO_LABEL } from '../../../../core/models/hallazgo.model';
import { ESTADO_AUDITORIA_LABEL } from '../../../../core/models/auditoria.model';
import { AppCard } from '../../../../shared/ui/app-card/app-card';

@Component({
  selector: 'app-dashboard-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PIcon, AppCard],
  templateUrl: './dashboard-page.html',
})
export default class DashboardPage implements OnInit {
  private dashboardSvc = inject(DashboardService);

  readonly data = rxResource({
    stream: () => this.dashboardSvc.obtener(),
  });

  // Re-exposiciones para el template
  protected readonly CATEGORIA_LABEL = CATEGORIA_LABEL;
  protected readonly ESTADO_AUDITORIA_LABEL = ESTADO_AUDITORIA_LABEL;
  protected readonly ESTADO_HALLAZGO_LABEL = ESTADO_HALLAZGO_LABEL;
  protected readonly SEVERIDAD_LABEL = SEVERIDAD_LABEL;
  protected readonly NIVEL_RIESGO_LABEL = NIVEL_RIESGO_LABEL;
  protected readonly NIVEL_RIESGO_CLASS = NIVEL_RIESGO_CLASS;

  protected readonly niveles: Array<'bajo' | 'medio' | 'alto' | 'critico'> = [
    'bajo',
    'medio',
    'alto',
    'critico',
  ];

  ngOnInit(): void {
    this.data.reload();
  }

  protected recargar(): void {
    this.data.reload();
  }

  protected formatPercent = (n: number, total: number): number =>
    total === 0 ? 0 : Math.round((n / total) * 100);

  protected objectKeys = (obj: Record<string, any> | undefined | null): string[] =>
    obj ? Object.keys(obj) : [];

  protected severidadLabel(key: string): string {
    return (this.SEVERIDAD_LABEL as Record<string, string>)[key] ?? key;
  }

  protected estadoAuditoriaLabel(key: string): string {
    return (this.ESTADO_AUDITORIA_LABEL as Record<string, string>)[key] ?? key;
  }

  protected estadoHallazgoLabel(key: string): string {
    return (this.ESTADO_HALLAZGO_LABEL as Record<string, string>)[key] ?? key;
  }
}