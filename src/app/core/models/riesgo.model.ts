// src/app/core/models/riesgo.model.ts

export type CategoriaRiesgo =
  | 'estrategico'
  | 'operativo'
  | 'financiero'
  | 'cumplimiento'
  | 'tecnologico'
  | 'reputacional';

export type EstadoRiesgo =
  | 'identificado'
  | 'evaluado'
  | 'en_tratamiento'
  | 'aceptado'
  | 'cerrado';

export type NivelRiesgo = 'bajo' | 'medio' | 'alto' | 'critico';

export interface Riesgo {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: CategoriaRiesgo;
  estado: EstadoRiesgo;
  probabilidad: number;
  impacto: number;
  nivel_inherente: NivelRiesgo;
  responsable: string;
  creado_en: string;
  actualizado_en: string;
}

export interface RiesgoCreate {
  codigo: string;
  nombre: string;
  descripcion?: string;
  categoria: CategoriaRiesgo;
  probabilidad: number;
  impacto: number;
  responsable: string;
}

export interface RiesgoUpdate {
  nombre?: string;
  descripcion?: string;
  responsable?: string;
}

export interface RiesgoEvaluar {
  probabilidad: number;
  impacto: number;
}

export interface RiesgoCambiarEstado {
  estado: EstadoRiesgo;
}

export const CATEGORIAS_RIESGO: CategoriaRiesgo[] = [
  'estrategico',
  'operativo',
  'financiero',
  'cumplimiento',
  'tecnologico',
  'reputacional',
];

export const ESTADOS_RIESGO: EstadoRiesgo[] = [
  'identificado',
  'evaluado',
  'en_tratamiento',
  'aceptado',
  'cerrado',
];

export const NIVELES_RIESGO: NivelRiesgo[] = ['bajo', 'medio', 'alto', 'critico'];

export const CATEGORIA_LABEL: Record<CategoriaRiesgo, string> = {
  estrategico: 'Estratégico',
  operativo: 'Operativo',
  financiero: 'Financiero',
  cumplimiento: 'Cumplimiento',
  tecnologico: 'Tecnológico',
  reputacional: 'Reputacional',
};

export const ESTADO_RIESGO_LABEL: Record<EstadoRiesgo, string> = {
  identificado: 'Identificado',
  evaluado: 'Evaluado',
  en_tratamiento: 'En tratamiento',
  aceptado: 'Aceptado',
  cerrado: 'Cerrado',
};

export const NIVEL_RIESGO_CLASS: Record<NivelRiesgo, string> = {
  bajo: 'tag tag-success',
  medio: 'tag tag-info',
  alto: 'tag tag-warning',
  critico: 'tag tag-danger',
};

export const NIVEL_RIESGO_LABEL: Record<NivelRiesgo, string> = {
  bajo: 'Bajo',
  medio: 'Medio',
  alto: 'Alto',
  critico: 'Crítico',
};