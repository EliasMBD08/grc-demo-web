// src/app/features/controles/pages/controles-list/controles-list.ts
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { PIcon } from '@primeicons/angular/p-icon';
import { ActivatedRoute, Router } from '@angular/router';
import { ControlesService } from '../../../../core/services/controles';
import { RiesgosService } from '../../../../core/services/riesgos';
import {
  Control,
  EFECTIVIDAD_CLASS,
  EFECTIVIDAD_CONTROL_LABEL,
  EFECTIVIDADES_CONTROL,
  EfectividadControl,
  FRECUENCIA_CONTROL_LABEL,
  TIPO_CONTROL_LABEL,
} from '../../../../core/models/control.model';
import { Riesgo } from '../../../../core/models/riesgo.model';
import { AppButton } from '../../../../shared/ui/app-button/app-button';
import { AppCard } from '../../../../shared/ui/app-card/app-card';
import { AppDialog } from '../../../../shared/ui/app-dialog/app-dialog';
import { ConfirmDialogService } from '../../../../shared/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { FilterDropdown, FilterOption } from '../../../../shared/ui/filter-dropdown/filter-dropdown';
import { ControlForm } from '../control-form/control-form';

@Component({
  selector: 'app-controles-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PIcon, AppButton, AppCard, AppDialog, FilterDropdown, ControlForm],
  templateUrl: './controles-list.html',
})
export default class ControlesList {
  private svc = inject(ControlesService);
  private riesgosSvc = inject(RiesgosService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmDialogService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Filtro inicial desde queryParam ?riesgo_id=...
  readonly riesgoFiltroId = signal<string | null>(this.route.snapshot.queryParamMap.get('riesgo_id'));
  readonly mostrarInactivos = signal(false);

  readonly data = rxResource({
    stream: () => this.svc.listar(this.riesgoFiltroId() ?? undefined),
  });

  readonly riesgos = signal<Riesgo[]>([]);
  readonly riesgosOptions = computed<FilterOption<string | null>[]>(() => [
    { value: null, label: 'Todos' },
    ...this.riesgos().map((r) => ({ value: r.id, label: `${r.codigo} — ${r.nombre}` })),
  ]);

  readonly efectividades: FilterOption<EfectividadControl>[] = [
    { value: null, label: 'Todas' },
    ...EFECTIVIDADES_CONTROL.map((e) => ({ value: e, label: EFECTIVIDAD_CONTROL_LABEL[e] })),
  ];

  // Filtros UI
  readonly searchTerm = signal('');
  readonly filtroEfectividad = signal<EfectividadControl | null>(null);
  readonly filtroRiesgo = signal<string | null>(this.riesgoFiltroId());

  readonly controles = computed(() => {
    const all = this.data.value() ?? [];
    return this.mostrarInactivos() ? all : all.filter((c) => c.activo);
  });

  readonly controlesFiltrados = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const ef = this.filtroEfectividad();
    const rsk = this.filtroRiesgo();
    return this.controles().filter((c) => {
      const matchTerm =
        !term ||
        c.codigo.toLowerCase().includes(term) ||
        c.nombre.toLowerCase().includes(term);
      const matchEf = !ef || c.efectividad === ef;
      const matchRsk = !rsk || c.riesgo_id === rsk;
      return matchTerm && matchEf && matchRsk;
    });
  });

  readonly TIPO_CONTROL_LABEL = TIPO_CONTROL_LABEL;
  readonly FRECUENCIA_CONTROL_LABEL = FRECUENCIA_CONTROL_LABEL;
  readonly EFECTIVIDAD_CONTROL_LABEL = EFECTIVIDAD_CONTROL_LABEL;
  readonly EFECTIVIDAD_CLASS = EFECTIVIDAD_CLASS;

  // Modal
  readonly modalOpen = signal(false);
  readonly controlEdit = signal<Control | null>(null);

  constructor() {
    this.riesgosSvc.listar().subscribe({
      next: (rs) => this.riesgos.set(rs),
    });
  }

  recargar(): void {
    this.data.reload();
  }

  cambiarFiltroRiesgo(v: string | null): void {
    this.filtroRiesgo.set(v);
    this.riesgoFiltroId.set(v);
    this.data.reload();
    // Actualizar queryParam
    this.router.navigate([], {
      queryParams: v ? { riesgo_id: v } : {},
      queryParamsHandling: 'merge',
    });
  }

  toggleInactivos(): void {
    this.mostrarInactivos.update((v) => !v);
  }

  abrirCrear(): void {
    this.controlEdit.set(null);
    this.modalOpen.set(true);
  }

  abrirEditar(c: Control): void {
    this.controlEdit.set(c);
    this.modalOpen.set(true);
  }

  cerrarForm(): void {
    this.modalOpen.set(false);
    this.controlEdit.set(null);
  }

  onSaved(): void {
    this.cerrarForm();
    this.data.reload();
  }

  eliminar(c: Control): void {
    this.confirm.confirm({
      header: 'Desactivar control',
      message: `¿Desactivar el control ${c.codigo} "${c.nombre}"? Soft-delete: la fila permanece pero no se considera activo.`,
      acceptLabel: 'Desactivar',
      rejectLabel: 'Cancelar',
      severity: 'danger',
      onAccept: () => {
        this.svc.eliminar(c.id).subscribe({
          next: () => {
            this.toast.success('Control desactivado', c.codigo);
            this.data.reload();
          },
          error: (err: { error?: { detail?: string } }) =>
            this.toast.error('Error', err.error?.detail ?? 'No se pudo desactivar'),
        });
      },
    });
  }
}