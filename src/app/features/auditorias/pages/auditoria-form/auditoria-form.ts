// src/app/features/auditorias/pages/auditoria-form/auditoria-form.ts
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import {
  form,
  required,
  minLength,
  maxLength,
  pattern,
} from '@angular/forms/signals';
import { TextInput } from '../../../../shared/ui/text-input/text-input';
import { TextareaField } from '../../../../shared/ui/textarea-field/textarea-field';
import { SelectField } from '../../../../shared/ui/select-field/select-field';
import { DatetimeField } from '../../../../shared/ui/datetime-field/datetime-field';
import { AppButton } from '../../../../shared/ui/app-button/app-button';
import { AuditoriasService } from '../../../../core/services/auditorias';
import {
  Auditoria,
  AuditoriaCreate,
  ESTADO_AUDITORIA_LABEL,
  ESTADOS_AUDITORIA,
  EstadoAuditoria,
  TIPO_AUDITORIA_LABEL,
  TIPOS_AUDITORIA,
  TipoAuditoria,
} from '../../../../core/models/auditoria.model';
import { ToastService } from '../../../../shared/ui/toast/toast.service';

export interface AuditoriaFormModel {
  codigo: string;
  nombre: string;
  objetivo: string;
  alcance: string;
  tipo: TipoAuditoria | null;
  fecha_inicio: string;
  fecha_fin: string;
  auditor_lider: string;
}

@Component({
  selector: 'app-auditoria-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TextInput,
    TextareaField,
    SelectField,
    DatetimeField,
    AppButton,
  ],
  templateUrl: './auditoria-form.html',
})
export class AuditoriaForm implements OnInit {
  private svc = inject(AuditoriasService);
  private toast = inject(ToastService);

  readonly auditoria = input<Auditoria | null>(null);
  readonly saved = output<Auditoria>();
  readonly cancelled = output<void>();

  readonly isEdit = computed(() => this.auditoria() !== null);
  readonly submitting = signal(false);

  readonly tipos = TIPOS_AUDITORIA.map((t) => ({ label: TIPO_AUDITORIA_LABEL[t], value: t }));
  readonly estados = ESTADOS_AUDITORIA.map((e) => ({
    label: ESTADO_AUDITORIA_LABEL[e],
    value: e,
  }));

  private readonly formModel = signal<AuditoriaFormModel>({
    codigo: '',
    nombre: '',
    objetivo: '',
    alcance: '',
    tipo: null,
    fecha_inicio: '',
    fecha_fin: '',
    auditor_lider: '',
  });

  readonly form = form(this.formModel, (s) => {
    required(s.codigo, { message: 'Código requerido' });
    pattern(s.codigo, /^AUD-\d{3,6}$/, {
      message: 'Debe tener formato AUD-0001',
    });
    required(s.nombre, { message: 'Nombre requerido' });
    minLength(s.nombre, 3, { message: 'Mínimo 3' });
    maxLength(s.nombre, 200, { message: 'Máximo 200' });
    required(s.tipo, { message: 'Selecciona tipo' });
    required(s.fecha_inicio, { message: 'Fecha inicio requerida' });
    required(s.fecha_fin, { message: 'Fecha fin requerida' });
    required(s.auditor_lider, { message: 'Auditor líder requerido' });
    minLength(s.auditor_lider, 2, { message: 'Mínimo 2' });
  });

  ngOnInit(): void {
    const a = this.auditoria();
    if (a) {
      this.formModel.set({
        codigo: a.codigo,
        nombre: a.nombre,
        objetivo: a.objetivo ?? '',
        alcance: a.alcance ?? '',
        tipo: a.tipo,
        fecha_inicio: a.fecha_inicio,
        fecha_fin: a.fecha_fin,
        auditor_lider: a.auditor_lider,
      });
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.form().markAsTouched();
    if (this.form().invalid()) return;

    const m = this.formModel();
    if (m.fecha_fin < m.fecha_inicio) {
      this.toast.error('Fechas inválidas', 'La fecha fin debe ser ≥ fecha inicio');
      return;
    }

    const payload: AuditoriaCreate = {
      codigo: m.codigo.toUpperCase(),
      nombre: m.nombre,
      objetivo: m.objetivo,
      alcance: m.alcance,
      tipo: m.tipo!,
      fecha_inicio: m.fecha_inicio,
      fecha_fin: m.fecha_fin,
      auditor_lider: m.auditor_lider,
    };

    this.submitting.set(true);
    const obs = this.isEdit()
      ? this.svc.actualizar(this.auditoria()!.id, payload)
      : this.svc.crear(payload);

    obs.subscribe({
      next: (saved) => {
        this.toast.success(
          this.isEdit() ? 'Auditoría actualizada' : 'Auditoría creada',
          `Código ${saved.codigo}`,
        );
        this.saved.emit(saved);
      },
      error: (err: { error?: { detail?: string } }) => {
        this.toast.error('Error', err.error?.detail ?? 'No se pudo guardar la auditoría');
        this.submitting.set(false);
      },
    });
  }
}