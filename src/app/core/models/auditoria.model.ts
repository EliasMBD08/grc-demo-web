// src/app/core/models/auditoria.model.ts

export type TipoAuditoria =
  | 'interna'
  | 'externa'
  | 'cumplimiento'
  | 'financiera'
  | 'operativa'
  | 'sistemas';

export type EstadoAuditoria = 'planificada' | 'en_curso' | 'completada' | 'cancelada';

export interface Auditoria {
  id: string;
  codigo: string;
  nombre: string;
  objetivo: string;
  alcance: string;
  tipo: TipoAuditoria;
  estado: EstadoAuditoria;
  fecha_inicio: string;
  fecha_fin: string;
  auditor_lider: string;
  creado_en: string;
  actualizado_en: string;
}

export interface AuditoriaCreate {
  codigo: string;
  nombre: string;
  objetivo?: string;
  alcance?: string;
  tipo: TipoAuditoria;
  fecha_inicio: string;
  fecha_fin: string;
  auditor_lider: string;
}

export interface AuditoriaUpdate {
  nombre?: string;
  objetivo?: string;
  alcance?: string;
  auditor_lider?: string;
}

export interface AuditoriaCambiarEstado {
  estado: EstadoAuditoria;
}

export const TIPOS_AUDITORIA: TipoAuditoria[] = [
  'interna',
  'externa',
  'cumplimiento',
  'financiera',
  'operativa',
  'sistemas',
];

export const ESTADOS_AUDITORIA: EstadoAuditoria[] = [
  'planificada',
  'en_curso',
  'completada',
  'cancelada',
];

export const TIPO_AUDITORIA_LABEL: Record<TipoAuditoria, string> = {
  interna: 'Interna',
  externa: 'Externa',
  cumplimiento: 'Cumplimiento',
  financiera: 'Financiera',
  operativa: 'Operativa',
  sistemas: 'Sistemas',
};

export const ESTADO_AUDITORIA_LABEL: Record<EstadoAuditoria, string> = {
  planificada: 'Planificada',
  en_curso: 'En curso',
  completada: 'Completada',
  cancelada: 'Cancelada',
};

export const ESTADO_AUDITORIA_CLASS: Record<EstadoAuditoria, string> = {
  planificada: 'tag tag-info',
  en_curso: 'tag tag-warning',
  completada: 'tag tag-success',
  cancelada: 'tag tag-gray',
};