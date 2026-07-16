// src/app/core/models/hallazgo.model.ts

export type TipoHallazgo =
  | 'conformidad'
  | 'no_conformidad'
  | 'observacion'
  | 'oportunidad_mejora';

export type SeveridadHallazgo = 'baja' | 'media' | 'alta' | 'critica';
export type EstadoHallazgo = 'abierto' | 'en_tratamiento' | 'cerrado';

export interface Hallazgo {
  id: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  tipo: TipoHallazgo;
  severidad: SeveridadHallazgo;
  estado: EstadoHallazgo;
  fecha_deteccion: string;
  evidencia: string;
  control_id: string | null;
  auditoria_id: string | null;
  creado_en: string;
  actualizado_en: string;
}

export interface HallazgoCreate {
  codigo: string;
  titulo: string;
  descripcion?: string;
  tipo: TipoHallazgo;
  severidad: SeveridadHallazgo;
  fecha_deteccion: string;
  evidencia?: string;
  control_id?: string | null;
  auditoria_id?: string | null;
}

export interface HallazgoUpdate {
  titulo?: string;
  descripcion?: string;
  evidencia?: string;
  severidad?: SeveridadHallazgo;
}

export const TIPOS_HALLAZGO: TipoHallazgo[] = [
  'conformidad',
  'no_conformidad',
  'observacion',
  'oportunidad_mejora',
];

export const SEVERIDADES_HALLAZGO: SeveridadHallazgo[] = ['baja', 'media', 'alta', 'critica'];
export const ESTADOS_HALLAZGO: EstadoHallazgo[] = ['abierto', 'en_tratamiento', 'cerrado'];

export const TIPO_HALLAZGO_LABEL: Record<TipoHallazgo, string> = {
  conformidad: 'Conformidad',
  no_conformidad: 'No conformidad',
  observacion: 'Observación',
  oportunidad_mejora: 'Oportunidad de mejora',
};

export const SEVERIDAD_LABEL: Record<SeveridadHallazgo, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
  critica: 'Crítica',
};

export const ESTADO_HALLAZGO_LABEL: Record<EstadoHallazgo, string> = {
  abierto: 'Abierto',
  en_tratamiento: 'En tratamiento',
  cerrado: 'Cerrado',
};

export const SEVERIDAD_CLASS: Record<SeveridadHallazgo, string> = {
  baja: 'tag tag-gray',
  media: 'tag tag-info',
  alta: 'tag tag-warning',
  critica: 'tag tag-danger',
};

export const ESTADO_HALLAZGO_CLASS: Record<EstadoHallazgo, string> = {
  abierto: 'tag tag-warning',
  en_tratamiento: 'tag tag-info',
  cerrado: 'tag tag-success',
};