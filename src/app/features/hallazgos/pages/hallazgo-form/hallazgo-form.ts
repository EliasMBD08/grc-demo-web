// src/app/features/hallazgos/pages/hallazgo-form/hallazgo-form.ts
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
import { HallazgosService } from '../../../../core/services/hallazgos';
import { AuditoriasService } from '../../../../core/services/auditorias';
import { ControlesService } from '../../../../core/services/controles';
import {
  ESTADOS_HALLAZGO,
  ESTADO_HALLAZGO_LABEL,
  EstadoHallazgo,
  Hallazgo,
  HallazgoCreate,
  SEVERIDADES_HALLAZGO,
  SEVERIDAD_LABEL,
  SeveridadHallazgo,
  TIPO_HALLAZGO_LABEL,
  TIPOS_HALLAZGO,
  TipoHallazgo,
} from '../../../../core/models/hallazgo.model';
import { Auditoria } from '../../../../core/models/auditoria.model';
import { Control } from '../../../../core/models/control.model';
import { ToastService } from '../../../../shared/ui/toast/toast.service';

export interface HallazgoFormModel {
  codigo: string;
  titulo: string;
  descripcion: string;
  tipo: TipoHallazgo | null;
  severidad: SeveridadHallazgo | null;
  fecha_deteccion: string;
  evidencia: string;
  control_id: string | null;
  auditoria_id: string | null;
}

@Component({
  selector: 'app-hallazgo-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TextInput,
    TextareaField,
    SelectField,
    DatetimeField,
    AppButton,
  ],
  templateUrl: './hallazgo-form.html',
})
export class HallazgoForm implements OnInit {
  private svc = inject(HallazgosService);
  private auditoriasSvc = inject(AuditoriasService);
  private controlesSvc = inject(ControlesService);
  private toast = inject(ToastService);

  readonly hallazgo = input<Hallazgo | null>(null);
  readonly saved = output<Hallazgo>();
  readonly cancelled = output<void>();

  readonly isEdit = computed(() => this.hallazgo() !== null);
  readonly submitting = signal(false);

  readonly tipos = TIPOS_HALLAZGO.map((t) => ({ label: TIPO_HALLAZGO_LABEL[t], value: t }));
  readonly severidades = SEVERIDADES_HALLAZGO.map((s) => ({
    label: SEVERIDAD_LABEL[s],
    value: s,
  }));

  readonly auditorias = signal<Auditoria[]>([]);
  readonly controles = signal<Control[]>([]);

  readonly auditoriasOptions = computed(() => [
    { label: 'Sin auditoría', value: null as string | null },
    ...this.auditorias().map((a) => ({
      label: `${a.codigo} — ${a.nombre}`,
      value: a.id,
    })),
  ]);

  readonly controlesOptions = computed(() => [
    { label: 'Sin control', value: null as string | null },
    ...this.controles().map((c) => ({
      label: `${c.codigo} — ${c.nombre}`,
      value: c.id,
    })),
  ]);

  private readonly formModel = signal<HallazgoFormModel>({
    codigo: '',
    titulo: '',
    descripcion: '',
    tipo: null,
    severidad: null,
    fecha_deteccion: '',
    evidencia: '',
    control_id: null,
    auditoria_id: null,
  });

  readonly form = form(this.formModel, (s) => {
    required(s.codigo, { message: 'Código requerido' });
    pattern(s.codigo, /^H-\d{3,6}$/, {
      message: 'Debe tener formato H-0001',
    });
    required(s.titulo, { message: 'Título requerido' });
    minLength(s.titulo, 3, { message: 'Mínimo 3' });
    maxLength(s.titulo, 200, { message: 'Máximo 200' });
    required(s.tipo, { message: 'Selecciona tipo' });
    required(s.severidad, { message: 'Selecciona severidad' });
    required(s.fecha_deteccion, { message: 'Fecha requerida' });
  });

  ngOnInit(): void {
    this.auditoriasSvc.listar().subscribe({ next: (rs) => this.auditorias.set(rs) });
    this.controlesSvc.listar().subscribe({ next: (cs) => this.controles.set(cs) });

    const h = this.hallazgo();
    if (h) {
      this.formModel.set({
        codigo: h.codigo,
        titulo: h.titulo,
        descripcion: h.descripcion ?? '',
        tipo: h.tipo,
        severidad: h.severidad,
        fecha_deteccion: h.fecha_deteccion,
        evidencia: h.evidencia ?? '',
        control_id: h.control_id,
        auditoria_id: h.auditoria_id,
      });
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.form().markAsTouched();
    if (this.form().invalid()) return;

    const m = this.formModel();
    const payload: HallazgoCreate = {
      codigo: m.codigo.toUpperCase(),
      titulo: m.titulo,
      descripcion: m.descripcion,
      tipo: m.tipo!,
      severidad: m.severidad!,
      fecha_deteccion: m.fecha_deteccion,
      evidencia: m.evidencia,
      control_id: m.control_id,
      auditoria_id: m.auditoria_id,
    };

    this.submitting.set(true);
    const obs = this.isEdit()
      ? this.svc.actualizar(this.hallazgo()!.id, payload)
      : this.svc.crear(payload);

    obs.subscribe({
      next: (saved) => {
        this.toast.success(
          this.isEdit() ? 'Hallazgo actualizado' : 'Hallazgo creado',
          `Código ${saved.codigo}`,
        );
        this.saved.emit(saved);
      },
      error: (err: { error?: { detail?: string } }) => {
        this.toast.error('Error', err.error?.detail ?? 'No se pudo guardar el hallazgo');
        this.submitting.set(false);
      },
    });
  }
}