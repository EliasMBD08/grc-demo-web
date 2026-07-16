// src/app/features/auditorias/pages/auditorias-list/auditorias-list.ts
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { PIcon } from '@primeicons/angular/p-icon';
import { FormField, form, required } from '@angular/forms/signals';
import { AuditoriasService } from '../../../../core/services/auditorias';
import { HallazgosService } from '../../../../core/services/hallazgos';
import {
  Auditoria,
  ESTADO_AUDITORIA_CLASS,
  ESTADO_AUDITORIA_LABEL,
  ESTADOS_AUDITORIA,
  EstadoAuditoria,
  TIPO_AUDITORIA_LABEL,
} from '../../../../core/models/auditoria.model';
import { AppButton } from '../../../../shared/ui/app-button/app-button';
import { AppCard } from '../../../../shared/ui/app-card/app-card';
import { AppDialog } from '../../../../shared/ui/app-dialog/app-dialog';
import { ConfirmDialogService } from '../../../../shared/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { SelectField } from '../../../../shared/ui/select-field/select-field';
import { FilterDropdown, FilterOption } from '../../../../shared/ui/filter-dropdown/filter-dropdown';
import { AuditoriaForm } from '../auditoria-form/auditoria-form';

@Component({
  selector: 'app-auditorias-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PIcon, AppButton, AppCard, AppDialog, SelectField, FilterDropdown, AuditoriaForm],
  templateUrl: './auditorias-list.html',
})
export default class AuditoriasList {
  private svc = inject(AuditoriasService);
  private hallazgosSvc = inject(HallazgosService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmDialogService);

  readonly data = rxResource({
    stream: () => this.svc.listar(),
  });

  // Filtros UI
  readonly searchTerm = signal('');
  readonly filtroEstado = signal<EstadoAuditoria | null>(null);

  readonly estados: FilterOption<EstadoAuditoria>[] = ESTADOS_AUDITORIA.map((e) => ({
    value: e,
    label: ESTADO_AUDITORIA_LABEL[e],
  }));

  readonly auditorias = computed(() => this.data.value() ?? []);
  readonly auditoriasFiltradas = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const est = this.filtroEstado();
    return this.auditorias().filter((a) => {
      const matchTerm =
        !term ||
        a.codigo.toLowerCase().includes(term) ||
        a.nombre.toLowerCase().includes(term);
      const matchEst = !est || a.estado === est;
      return matchTerm && matchEst;
    });
  });

  readonly TIPO_AUDITORIA_LABEL = TIPO_AUDITORIA_LABEL;
  readonly ESTADO_AUDITORIA_LABEL = ESTADO_AUDITORIA_LABEL;
  readonly ESTADO_AUDITORIA_CLASS = ESTADO_AUDITORIA_CLASS;
  readonly ESTADOS_AUDITORIA = ESTADOS_AUDITORIA;

  // Modal crear/editar
  readonly modalFormOpen = signal(false);
  readonly auditoriaEdit = signal<Auditoria | null>(null);

  // Modal cambiar estado
  readonly modalEstadoOpen = signal(false);
  readonly auditoriaEstado = signal<Auditoria | null>(null);
  readonly nuevoEstadoModel = signal<{ estado: EstadoAuditoria | null }>({ estado: null });
  readonly nuevoEstadoForm = form(this.nuevoEstadoModel, (s) => {
    required(s.estado, { message: 'Selecciona un estado' });
  });
  readonly estadosOptions = ESTADOS_AUDITORIA.map((e) => ({
    label: ESTADO_AUDITORIA_LABEL[e],
    value: e,
  }));

  // Modal ver hallazgos
  readonly modalHallazgosOpen = signal(false);
  readonly auditoriaHallazgos = signal<Auditoria | null>(null);
  readonly hallazgosAuditoria = signal<any[]>([]);
  readonly loadingHallazgos = signal(false);

  recargar(): void {
    this.data.reload();
  }

  // ────── Crear / Editar ──────
  abrirCrear(): void {
    this.auditoriaEdit.set(null);
    this.modalFormOpen.set(true);
  }

  abrirEditar(a: Auditoria): void {
    this.auditoriaEdit.set(a);
    this.modalFormOpen.set(true);
  }

  cerrarForm(): void {
    this.modalFormOpen.set(false);
    this.auditoriaEdit.set(null);
  }

  onSaved(): void {
    this.cerrarForm();
    this.data.reload();
  }

  // ────── Cambiar estado ──────
  abrirCambiarEstado(a: Auditoria): void {
    this.auditoriaEstado.set(a);
    this.nuevoEstadoModel.set({ estado: null });
    this.modalEstadoOpen.set(true);
  }

  cerrarCambiarEstado(): void {
    this.modalEstadoOpen.set(false);
    this.auditoriaEstado.set(null);
  }

  confirmarCambiarEstado(): void {
    const a = this.auditoriaEstado();
    const est = this.nuevoEstadoModel().estado;
    if (!a || !est) return;

    this.svc.cambiarEstado(a.id, { estado: est }).subscribe({
      next: () => {
        this.toast.success('Estado actualizado', `${a.codigo} → ${ESTADO_AUDITORIA_LABEL[est]}`);
        this.cerrarCambiarEstado();
        this.data.reload();
      },
      error: (err: { error?: { detail?: string } }) => {
        if (err.error?.detail?.includes('transición')) {
          this.toast.warning('Transición no permitida', err.error.detail);
        } else {
          this.toast.error('Error', err.error?.detail ?? 'No se pudo cambiar el estado');
        }
      },
    });
  }

  // ────── Ver hallazgos ──────
  verHallazgos(a: Auditoria): void {
    this.auditoriaHallazgos.set(a);
    this.loadingHallazgos.set(true);
    this.modalHallazgosOpen.set(true);

    this.hallazgosSvc.listar({ auditoria_id: a.id }).subscribe({
      next: (hs) => {
        this.hallazgosAuditoria.set(hs);
        this.loadingHallazgos.set(false);
      },
      error: () => {
        this.hallazgosAuditoria.set([]);
        this.loadingHallazgos.set(false);
      },
    });
  }

  cerrarHallazgos(): void {
    this.modalHallazgosOpen.set(false);
    this.auditoriaHallazgos.set(null);
    this.hallazgosAuditoria.set([]);
  }

  formatFecha(iso: string): string {
    if (!iso) return '—';
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleDateString('es-PE', { year: 'numeric', month: 'short', day: '2-digit' });
  }
}