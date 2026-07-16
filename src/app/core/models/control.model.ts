// src/app/core/models/control.model.ts

export type TipoControl = 'preventivo' | 'detectivo' | 'correctivo';
export type NaturalezaControl = 'manual' | 'automatico' | 'semi_automatico';
export type FrecuenciaControl =
  | 'diaria'
  | 'semanal'
  | 'mensual'
  | 'trimestral'
  | 'semestral'
  | 'anual';
export type EfectividadControl = 'baja' | 'media' | 'alta';

export interface Control {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo: TipoControl;
  naturaleza: NaturalezaControl;
  frecuencia: FrecuenciaControl;
  efectividad: EfectividadControl;
  responsable: string;
  riesgo_id: string | null;
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
}

export interface ControlCreate {
  codigo: string;
  nombre: string;
  descripcion?: string;
  tipo: TipoControl;
  naturaleza: NaturalezaControl;
  frecuencia: FrecuenciaControl;
  efectividad: EfectividadControl;
  responsable: string;
  riesgo_id?: string | null;
}

export interface ControlUpdate {
  nombre?: string;
  descripcion?: string;
  responsable?: string;
  efectividad?: EfectividadControl;
}

export const TIPOS_CONTROL: TipoControl[] = ['preventivo', 'detectivo', 'correctivo'];
export const NATURALEZAS_CONTROL: NaturalezaControl[] = [
  'manual',
  'automatico',
  'semi_automatico',
];
export const FRECUENCIAS_CONTROL: FrecuenciaControl[] = [
  'diaria',
  'semanal',
  'mensual',
  'trimestral',
  'semestral',
  'anual',
];
export const EFECTIVIDADES_CONTROL: EfectividadControl[] = ['baja', 'media', 'alta'];

export const TIPO_CONTROL_LABEL: Record<TipoControl, string> = {
  preventivo: 'Preventivo',
  detectivo: 'Detectivo',
  correctivo: 'Correctivo',
};

export const NATURALEZA_CONTROL_LABEL: Record<NaturalezaControl, string> = {
  manual: 'Manual',
  automatico: 'Automático',
  semi_automatico: 'Semi-automático',
};

export const FRECUENCIA_CONTROL_LABEL: Record<FrecuenciaControl, string> = {
  diaria: 'Diaria',
  semanal: 'Semanal',
  mensual: 'Mensual',
  trimestral: 'Trimestral',
  semestral: 'Semestral',
  anual: 'Anual',
};

export const EFECTIVIDAD_CONTROL_LABEL: Record<EfectividadControl, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
};

export const EFECTIVIDAD_CLASS: Record<EfectividadControl, string> = {
  baja: 'tag tag-danger',
  media: 'tag tag-warning',
  alta: 'tag tag-success',
};