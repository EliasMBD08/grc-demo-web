// src/app/features/controles/pages/control-form/control-form.ts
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
import { AppButton } from '../../../../shared/ui/app-button/app-button';
import { ControlesService } from '../../../../core/services/controles';
import { RiesgosService } from '../../../../core/services/riesgos';
import {
  Control,
  ControlCreate,
  EFECTIVIDADES_CONTROL,
  EFECTIVIDAD_CONTROL_LABEL,
  EfectividadControl,
  FRECUENCIA_CONTROL_LABEL,
  FRECUENCIAS_CONTROL,
  FrecuenciaControl,
  NATURALEZA_CONTROL_LABEL,
  NATURALEZAS_CONTROL,
  NaturalezaControl,
  TIPO_CONTROL_LABEL,
  TIPOS_CONTROL,
  TipoControl,
} from '../../../../core/models/control.model';
import { Riesgo } from '../../../../core/models/riesgo.model';
import { ToastService } from '../../../../shared/ui/toast/toast.service';

export interface ControlFormModel {
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo: TipoControl | null;
  naturaleza: NaturalezaControl | null;
  frecuencia: FrecuenciaControl | null;
  efectividad: EfectividadControl | null;
  responsable: string;
  riesgo_id: string | null;
}

@Component({
  selector: 'app-control-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TextInput, TextareaField, SelectField, AppButton],
  templateUrl: './control-form.html',
})
export class ControlForm implements OnInit {
  private svc = inject(ControlesService);
  private riesgosSvc = inject(RiesgosService);
  private toast = inject(ToastService);

  readonly control = input<Control | null>(null);
  readonly saved = output<Control>();
  readonly cancelled = output<void>();

  readonly isEdit = computed(() => this.control() !== null);
  readonly submitting = signal(false);

  readonly tipos = TIPOS_CONTROL.map((t) => ({ label: TIPO_CONTROL_LABEL[t], value: t }));
  readonly naturalezas = NATURALEZAS_CONTROL.map((n) => ({
    label: NATURALEZA_CONTROL_LABEL[n],
    value: n,
  }));
  readonly frecuencias = FRECUENCIAS_CONTROL.map((f) => ({
    label: FRECUENCIA_CONTROL_LABEL[f],
    value: f,
  }));
  readonly efectividades = EFECTIVIDADES_CONTROL.map((e) => ({
    label: EFECTIVIDAD_CONTROL_LABEL[e],
    value: e,
  }));

  readonly riesgos = signal<Riesgo[]>([]);

  readonly riesgosOptions = computed(() =>
    this.riesgos().map((r) => ({
      label: `${r.codigo} — ${r.nombre}`,
      value: r.id,
    })),
  );

  private readonly formModel = signal<ControlFormModel>({
    codigo: '',
    nombre: '',
    descripcion: '',
    tipo: null,
    naturaleza: null,
    frecuencia: null,
    efectividad: null,
    responsable: '',
    riesgo_id: null,
  });

  readonly form = form(this.formModel, (s) => {
    required(s.codigo, { message: 'Código requerido' });
    pattern(s.codigo, /^C-\d{3,6}$/, {
      message: 'Debe tener formato C-0001',
    });
    required(s.nombre, { message: 'Nombre requerido' });
    minLength(s.nombre, 3, { message: 'Mínimo 3' });
    maxLength(s.nombre, 200, { message: 'Máximo 200' });
    required(s.tipo, { message: 'Selecciona tipo' });
    required(s.naturaleza, { message: 'Selecciona naturaleza' });
    required(s.frecuencia, { message: 'Selecciona frecuencia' });
    required(s.efectividad, { message: 'Selecciona efectividad' });
    required(s.responsable, { message: 'Responsable requerido' });
    minLength(s.responsable, 2, { message: 'Mínimo 2' });
  });

  ngOnInit(): void {
    // Cargar lista de riesgos para el selector
    this.riesgosSvc.listar().subscribe({
      next: (rs) => this.riesgos.set(rs),
    });

    const c = this.control();
    if (c) {
      this.formModel.set({
        codigo: c.codigo,
        nombre: c.nombre,
        descripcion: c.descripcion ?? '',
        tipo: c.tipo,
        naturaleza: c.naturaleza,
        frecuencia: c.frecuencia,
        efectividad: c.efectividad,
        responsable: c.responsable,
        riesgo_id: c.riesgo_id,
      });
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.form().markAsTouched();
    if (this.form().invalid()) return;

    const m = this.formModel();
    const payload: ControlCreate = {
      codigo: m.codigo.toUpperCase(),
      nombre: m.nombre,
      descripcion: m.descripcion,
      tipo: m.tipo!,
      naturaleza: m.naturaleza!,
      frecuencia: m.frecuencia!,
      efectividad: m.efectividad!,
      responsable: m.responsable,
      riesgo_id: m.riesgo_id,
    };

    this.submitting.set(true);
    const obs = this.isEdit()
      ? this.svc.actualizar(this.control()!.id, payload)
      : this.svc.crear(payload);

    obs.subscribe({
      next: (saved) => {
        this.toast.success(
          this.isEdit() ? 'Control actualizado' : 'Control creado',
          `Código ${saved.codigo}`,
        );
        this.saved.emit(saved);
      },
      error: (err: { error?: { detail?: string } }) => {
        this.toast.error('Error', err.error?.detail ?? 'No se pudo guardar el control');
        this.submitting.set(false);
      },
    });
  }
}