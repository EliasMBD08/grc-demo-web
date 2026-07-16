// src/app/features/riesgos/pages/riesgo-form/riesgo-form.ts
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
  min,
  max,
  minLength,
  maxLength,
  pattern,
} from '@angular/forms/signals';
import { TextInput } from '../../../../shared/ui/text-input/text-input';
import { TextareaField } from '../../../../shared/ui/textarea-field/textarea-field';
import { SelectField } from '../../../../shared/ui/select-field/select-field';
import { AppButton } from '../../../../shared/ui/app-button/app-button';
import { RiesgosService } from '../../../../core/services/riesgos';
import {
  CATEGORIAS_RIESGO,
  CategoriaRiesgo,
  NivelRiesgo,
  Riesgo,
  RiesgoCreate,
} from '../../../../core/models/riesgo.model';
import { ToastService } from '../../../../shared/ui/toast/toast.service';

export interface RiesgoFormModel {
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: CategoriaRiesgo | null;
  probabilidad: number;
  impacto: number;
  responsable: string;
}

@Component({
  selector: 'app-riesgo-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TextInput, TextareaField, SelectField, AppButton],
  templateUrl: './riesgo-form.html',
})
export class RiesgoForm implements OnInit {
  private svc = inject(RiesgosService);
  private toast = inject(ToastService);

  readonly riesgo = input<Riesgo | null>(null);
  readonly saved = output<Riesgo>();
  readonly cancelled = output<void>();

  readonly isEdit = computed(() => this.riesgo() !== null);
  readonly submitting = signal(false);

  readonly categoriaOptions = CATEGORIAS_RIESGO.map((c) => ({ label: this.labelCategoria(c), value: c }));

  private readonly formModel = signal<RiesgoFormModel>({
    codigo: '',
    nombre: '',
    descripcion: '',
    categoria: null,
    probabilidad: 1,
    impacto: 1,
    responsable: '',
  });

  protected get model(): RiesgoFormModel {
    return this.formModel();
  }

  readonly form = form(this.formModel, (s) => {
    required(s.codigo, { message: 'Código requerido' });
    pattern(s.codigo, /^R-\d{3,6}$/, {
      message: 'Debe tener formato R-0001',
    });
    required(s.nombre, { message: 'Nombre requerido' });
    minLength(s.nombre, 3, { message: 'Mínimo 3 caracteres' });
    maxLength(s.nombre, 200, { message: 'Máximo 200 caracteres' });
    required(s.categoria, { message: 'Selecciona una categoría' });
    required(s.probabilidad, { message: 'Requerido' });
    min(s.probabilidad, 1, { message: 'Entre 1 y 5' });
    max(s.probabilidad, 5, { message: 'Entre 1 y 5' });
    required(s.impacto, { message: 'Requerido' });
    min(s.impacto, 1, { message: 'Entre 1 y 5' });
    max(s.impacto, 5, { message: 'Entre 1 y 5' });
    required(s.responsable, { message: 'Responsable requerido' });
    minLength(s.responsable, 2, { message: 'Mínimo 2 caracteres' });
  });

  readonly nivelPreview = computed<NivelRiesgo>(() => {
    const score = this.formModel().probabilidad * this.formModel().impacto;
    if (score <= 4) return 'bajo';
    if (score <= 9) return 'medio';
    if (score <= 16) return 'alto';
    return 'critico';
  });

  readonly NIVEL_CLASS: Record<NivelRiesgo, string> = {
    bajo: 'tag tag-success',
    medio: 'tag tag-info',
    alto: 'tag tag-warning',
    critico: 'tag tag-danger',
  };

  ngOnInit(): void {
    const r = this.riesgo();
    if (r) {
      this.formModel.set({
        codigo: r.codigo,
        nombre: r.nombre,
        descripcion: r.descripcion ?? '',
        categoria: r.categoria,
        probabilidad: r.probabilidad,
        impacto: r.impacto,
        responsable: r.responsable,
      });
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.form().markAsTouched();
    if (this.form().invalid()) return;

    const m = this.formModel();
    const payload: RiesgoCreate = {
      codigo: m.codigo.toUpperCase(),
      nombre: m.nombre,
      descripcion: m.descripcion,
      categoria: m.categoria!,
      probabilidad: Number(m.probabilidad),
      impacto: Number(m.impacto),
      responsable: m.responsable,
    };

    this.submitting.set(true);
    const obs = this.isEdit() ? this.svc.actualizar(this.riesgo()!.id, payload) : this.svc.crear(payload);

    obs.subscribe({
      next: (saved) => {
        this.toast.success(
          this.isEdit() ? 'Riesgo actualizado' : 'Riesgo creado',
          `Código ${saved.codigo}`,
        );
        this.saved.emit(saved);
      },
      error: (err: { error?: { detail?: string } }) => {
        this.toast.error('Error', err.error?.detail ?? 'No se pudo guardar el riesgo');
        this.submitting.set(false);
      },
    });
  }

  private labelCategoria(c: CategoriaRiesgo): string {
    return {
      estrategico: 'Estratégico',
      operativo: 'Operativo',
      financiero: 'Financiero',
      cumplimiento: 'Cumplimiento',
      tecnologico: 'Tecnológico',
      reputacional: 'Reputacional',
    }[c];
  }
}