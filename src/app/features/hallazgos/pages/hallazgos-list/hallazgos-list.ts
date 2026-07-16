// src/app/features/hallazgos/pages/hallazgos-list/hallazgos-list.ts
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { PIcon } from '@primeicons/angular/p-icon';
import { ActivatedRoute } from '@angular/router';
import { HallazgosService } from '../../../../core/services/hallazgos';
import { AuditoriasService } from '../../../../core/services/auditorias';
import { ControlesService } from '../../../../core/services/controles';
import {
  ESTADO_HALLAZGO_CLASS,
  ESTADO_HALLAZGO_LABEL,
  ESTADOS_HALLAZGO,
  EstadoHallazgo,
  Hallazgo,
  SEVERIDAD_CLASS,
  SEVERIDAD_LABEL,
  SeveridadHallazgo,
  SEVERIDADES_HALLAZGO,
  TIPO_HALLAZGO_LABEL,
} from '../../../../core/models/hallazgo.model';
import { Auditoria } from '../../../../core/models/auditoria.model';
import { Control } from '../../../../core/models/control.model';
import { AppButton } from '../../../../shared/ui/app-button/app-button';
import { AppCard } from '../../../../shared/ui/app-card/app-card';
import { AppDialog } from '../../../../shared/ui/app-dialog/app-dialog';
import { ConfirmDialogService } from '../../../../shared/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { FilterDropdown, FilterOption } from '../../../../shared/ui/filter-dropdown/filter-dropdown';
import { HallazgoForm } from '../hallazgo-form/hallazgo-form';

@Component({
  selector: 'app-hallazgos-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PIcon, AppButton, AppCard, AppDialog, FilterDropdown, HallazgoForm],
  templateUrl: './hallazgos-list.html',
})
export default class HallazgosList {
  private svc = inject(HallazgosService);
  private auditoriasSvc = inject(AuditoriasService);
  private controlesSvc = inject(ControlesService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmDialogService);
  private route = inject(ActivatedRoute);

  // Filtros desde query params
  readonly auditoriaFiltroId = signal<string | null>(
    this.route.snapshot.queryParamMap.get('auditoria_id'),
  );
  readonly controlFiltroId = signal<string | null>(
    this.route.snapshot.queryParamMap.get('control_id'),
  );

  readonly filtros = computed(() => ({
    auditoria_id: this.auditoriaFiltroId() ?? undefined,
    control_id: this.controlFiltroId() ?? undefined,
  }));

  readonly data = rxResource({
    stream: () => this.svc.listar(this.filtros()),
  });

  readonly auditorias = signal<Auditoria[]>([]);
  readonly controles = signal<Control[]>([]);

  readonly auditoriasOptions = computed<FilterOption<string | null>[]>(() => [
    { value: null, label: 'Todas' },
    ...this.auditorias().map((a) => ({
      value: a.id,
      label: `${a.codigo} — ${a.nombre}`,
    })),
  ]);

  readonly controlesOptions = computed<FilterOption<string | null>[]>(() => [
    { value: null, label: 'Todos' },
    ...this.controles().map((c) => ({
      value: c.id,
      label: `${c.codigo} — ${c.nombre}`,
    })),
  ]);

  readonly severidades: FilterOption<SeveridadHallazgo>[] = [
    { value: null, label: 'Todas' },
    ...SEVERIDADES_HALLAZGO.map((s) => ({ value: s, label: SEVERIDAD_LABEL[s] })),
  ];

  readonly estados: FilterOption<EstadoHallazgo>[] = [
    { value: null, label: 'Todos' },
    ...ESTADOS_HALLAZGO.map((e) => ({ value: e, label: ESTADO_HALLAZGO_LABEL[e] })),
  ];

  // Filtros UI
  readonly searchTerm = signal('');
  readonly filtroSeveridad = signal<SeveridadHallazgo | null>(null);
  readonly filtroEstado = signal<EstadoHallazgo | null>(null);
  readonly filtroAuditoria = signal<string | null>(this.auditoriaFiltroId());
  readonly filtroControl = signal<string | null>(this.controlFiltroId());

  readonly hallazgos = computed(() => this.data.value() ?? []);

  readonly hallazgosFiltrados = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const sev = this.filtroSeveridad();
    const est = this.filtroEstado();
    const aud = this.filtroAuditoria();
    const ctrl = this.filtroControl();
    return this.hallazgos().filter((h) => {
      const matchTerm =
        !term ||
        h.codigo.toLowerCase().includes(term) ||
        h.titulo.toLowerCase().includes(term);
      const matchSev = !sev || h.severidad === sev;
      const matchEst = !est || h.estado === est;
      const matchAud = !aud || h.auditoria_id === aud;
      const matchCtrl = !ctrl || h.control_id === ctrl;
      return matchTerm && matchSev && matchEst && matchAud && matchCtrl;
    });
  });

  readonly TIPO_HALLAZGO_LABEL = TIPO_HALLAZGO_LABEL;
  readonly SEVERIDAD_LABEL = SEVERIDAD_LABEL;
  readonly ESTADO_HALLAZGO_LABEL = ESTADO_HALLAZGO_LABEL;
  readonly SEVERIDAD_CLASS = SEVERIDAD_CLASS;
  readonly ESTADO_HALLAZGO_CLASS = ESTADO_HALLAZGO_CLASS;

  // Modal crear/editar
  readonly modalFormOpen = signal(false);
  readonly hallazgoEdit = signal<Hallazgo | null>(null);

  constructor() {
    this.auditoriasSvc.listar().subscribe({ next: (as) => this.auditorias.set(as) });
    this.controlesSvc.listar().subscribe({ next: (cs) => this.controles.set(cs) });
  }

  recargar(): void {
    this.data.reload();
  }

  aplicarFiltroAuditoria(v: string | null): void {
    this.filtroAuditoria.set(v);
    this.auditoriaFiltroId.set(v);
    this.data.reload();
  }

  aplicarFiltroControl(v: string | null): void {
    this.filtroControl.set(v);
    this.controlFiltroId.set(v);
    this.data.reload();
  }

  // ────── Crear / Editar ──────
  abrirCrear(): void {
    this.hallazgoEdit.set(null);
    this.modalFormOpen.set(true);
  }

  abrirEditar(h: Hallazgo): void {
    this.hallazgoEdit.set(h);
    this.modalFormOpen.set(true);
  }

  cerrarForm(): void {
    this.modalFormOpen.set(false);
    this.hallazgoEdit.set(null);
  }

  onSaved(): void {
    this.cerrarForm();
    this.data.reload();
  }

  // ────── Iniciar tratamiento ──────
  iniciarTratamiento(h: Hallazgo): void {
    this.svc.iniciarTratamiento(h.id).subscribe({
      next: () => {
        this.toast.success('Tratamiento iniciado', h.codigo);
        this.data.reload();
      },
      error: (err: { error?: { detail?: string } }) =>
        this.toast.error('Error', err.error?.detail ?? 'No se pudo iniciar el tratamiento'),
    });
  }

  // ────── Cerrar hallazgo ──────
  cerrar(h: Hallazgo): void {
    this.confirm.confirm({
      header: 'Cerrar hallazgo',
      message: `¿Cerrar el hallazgo ${h.codigo}? Una vez cerrado, el hallazgo es inmutable salvo que se cree uno nuevo.`,
      acceptLabel: 'Cerrar',
      rejectLabel: 'Cancelar',
      severity: 'warning',
      onAccept: () => {
        this.svc.cerrar(h.id).subscribe({
          next: () => {
            this.toast.success('Hallazgo cerrado', h.codigo);
            this.data.reload();
          },
          error: (err: { error?: { detail?: string } }) =>
            this.toast.error('Error', err.error?.detail ?? 'No se pudo cerrar el hallazgo'),
        });
      },
    });
  }

  formatFecha(iso: string): string {
    if (!iso) return '—';
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleDateString('es-PE', { year: 'numeric', month: 'short', day: '2-digit' });
  }
}