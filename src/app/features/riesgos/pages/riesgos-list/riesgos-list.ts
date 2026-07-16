// src/app/features/riesgos/pages/riesgos-list/riesgos-list.ts
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { PIcon } from '@primeicons/angular/p-icon';
import { Router } from '@angular/router';
import { form, required, min, max } from '@angular/forms/signals';
import { RiesgosService } from '../../../../core/services/riesgos';
import {
  ESTADO_RIESGO_LABEL,
  ESTADOS_RIESGO,
  EstadoRiesgo,
  NIVEL_RIESGO_CLASS,
  NIVEL_RIESGO_LABEL,
  NivelRiesgo,
  Riesgo,
} from '../../../../core/models/riesgo.model';
import { AppButton } from '../../../../shared/ui/app-button/app-button';
import { AppCard } from '../../../../shared/ui/app-card/app-card';
import { AppDialog } from '../../../../shared/ui/app-dialog/app-dialog';
import { ConfirmDialogService } from '../../../../shared/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { TextInput } from '../../../../shared/ui/text-input/text-input';
import { SelectField } from '../../../../shared/ui/select-field/select-field';
import { FilterDropdown, FilterOption } from '../../../../shared/ui/filter-dropdown/filter-dropdown';
import { RiesgoForm } from '../riesgo-form/riesgo-form';

@Component({
  selector: 'app-riesgos-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PIcon,
    AppButton,
    AppCard,
    AppDialog,
    TextInput,
    SelectField,
    FilterDropdown,
    RiesgoForm,
  ],
  templateUrl: './riesgos-list.html',
})
export default class RiesgosList {
  private svc = inject(RiesgosService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmDialogService);
  private router = inject(Router);

  readonly data = rxResource({
    stream: () => this.svc.listar(),
  });

  // Filtros UI
  readonly searchTerm = signal('');
  readonly filtroEstado = signal<EstadoRiesgo | null>(null);
  readonly filtroNivel = signal<NivelRiesgo | null>(null);

  readonly estados: FilterOption<EstadoRiesgo>[] = ESTADOS_RIESGO.map((e) => ({
    value: e,
    label: ESTADO_RIESGO_LABEL[e],
  }));
  readonly niveles: FilterOption<NivelRiesgo>[] = (
    ['bajo', 'medio', 'alto', 'critico'] as NivelRiesgo[]
  ).map((n) => ({ value: n, label: NIVEL_RIESGO_LABEL[n] }));

  readonly riesgos = computed(() => this.data.value() ?? []);

  readonly riesgosFiltrados = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const estado = this.filtroEstado();
    const nivel = this.filtroNivel();
    return this.riesgos().filter((r) => {
      const matchTerm =
        !term ||
        r.codigo.toLowerCase().includes(term) ||
        r.nombre.toLowerCase().includes(term);
      const matchEstado = !estado || r.estado === estado;
      const matchNivel = !nivel || r.nivel_inherente === nivel;
      return matchTerm && matchEstado && matchNivel;
    });
  });

  // Modal crear/editar
  readonly modalFormOpen = signal(false);
  readonly riesgoEdit = signal<Riesgo | null>(null);

  // Modal evaluar
  readonly modalEvaluarOpen = signal(false);
  readonly riesgoEvaluar = signal<Riesgo | null>(null);
  readonly evaluarModel = signal({ probabilidad: 1, impacto: 1 });
  readonly evaluarForm = form(this.evaluarModel, (s) => {
    required(s.probabilidad);
    min(s.probabilidad, 1, { message: 'Mínimo 1' });
    max(s.probabilidad, 5, { message: 'Máximo 5' });
    required(s.impacto);
    min(s.impacto, 1, { message: 'Mínimo 1' });
    max(s.impacto, 5, { message: 'Máximo 5' });
  });

  // Modal cambiar estado
  readonly modalEstadoOpen = signal(false);
  readonly riesgoEstado = signal<Riesgo | null>(null);
  readonly nuevoEstadoModel = signal<{ estado: EstadoRiesgo | null }>({ estado: null });
  readonly nuevoEstadoForm = form(this.nuevoEstadoModel, (s) => {
    required(s.estado, { message: 'Selecciona un estado' });
  });
  readonly estadoOptions = ESTADOS_RIESGO.map((e) => ({
    label: ESTADO_RIESGO_LABEL[e],
    value: e,
  }));

  readonly NIVEL_RIESGO_CLASS = NIVEL_RIESGO_CLASS;
  readonly ESTADO_RIESGO_LABEL = ESTADO_RIESGO_LABEL;
  readonly ESTADOS_RIESGO = ESTADOS_RIESGO;
  readonly NIVEL_RIESGO_LABEL = NIVEL_RIESGO_LABEL;

  recargar(): void {
    this.data.reload();
  }

  // ────── Crear / Editar ──────
  abrirCrear(): void {
    this.riesgoEdit.set(null);
    this.modalFormOpen.set(true);
  }

  abrirEditar(r: Riesgo): void {
    this.riesgoEdit.set(r);
    this.modalFormOpen.set(true);
  }

  cerrarForm(): void {
    this.modalFormOpen.set(false);
    this.riesgoEdit.set(null);
  }

  onSaved(): void {
    this.cerrarForm();
    this.data.reload();
  }

  // ────── Eliminar ──────
  eliminar(r: Riesgo): void {
    this.confirm.confirm({
      header: 'Eliminar riesgo',
      message: `¿Eliminar el riesgo ${r.codigo} "${r.nombre}"? Los controles y hallazgos vinculados quedarán con riesgo_id = NULL.`,
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      severity: 'danger',
      onAccept: () => {
        this.svc.eliminar(r.id).subscribe({
          next: () => {
            this.toast.success('Riesgo eliminado', r.codigo);
            this.data.reload();
          },
          error: (err: { error?: { detail?: string } }) =>
            this.toast.error('Error', err.error?.detail ?? 'No se pudo eliminar'),
        });
      },
    });
  }

  // ────── Evaluar ──────
  abrirEvaluar(r: Riesgo): void {
    this.riesgoEvaluar.set(r);
    this.evaluarModel.set({ probabilidad: r.probabilidad, impacto: r.impacto });
    this.modalEvaluarOpen.set(true);
  }

  cerrarEvaluar(): void {
    this.modalEvaluarOpen.set(false);
    this.riesgoEvaluar.set(null);
  }

  onSubmitEvaluar(event: Event): void {
    event.preventDefault();
    const r = this.riesgoEvaluar();
    if (!r) return;

    this.svc
      .evaluar(r.id, {
        probabilidad: Number(this.evaluarModel().probabilidad),
        impacto: Number(this.evaluarModel().impacto),
      })
      .subscribe({
        next: () => {
          this.toast.success('Riesgo evaluado', `${r.codigo} → ${r.estado}`);
          this.cerrarEvaluar();
          this.data.reload();
        },
        error: (err: { error?: { detail?: string } }) =>
          this.toast.error('Error', err.error?.detail ?? 'No se pudo evaluar'),
      });
  }

  // ────── Cambiar estado ──────
  abrirCambiarEstado(r: Riesgo): void {
    this.riesgoEstado.set(r);
    this.nuevoEstadoModel.set({ estado: null });
    this.modalEstadoOpen.set(true);
  }

  cerrarCambiarEstado(): void {
    this.modalEstadoOpen.set(false);
    this.riesgoEstado.set(null);
  }

  confirmarCambiarEstado(): void {
    const r = this.riesgoEstado();
    const est = this.nuevoEstadoModel().estado;
    if (!r || !est) return;

    this.svc.cambiarEstado(r.id, { estado: est }).subscribe({
      next: () => {
        this.toast.success('Estado actualizado', `${r.codigo} → ${ESTADO_RIESGO_LABEL[est]}`);
        this.cerrarCambiarEstado();
        this.data.reload();
      },
      error: (err: { error?: { detail?: string } }) =>
        this.toast.error('Error', err.error?.detail ?? 'No se pudo cambiar el estado'),
    });
  }

  // ────── Ver controles vinculados ──────
  irAControles(r: Riesgo): void {
    this.router.navigate(['/controles'], { queryParams: { riesgo_id: r.id } });
  }
}