// src/app/core/models/dashboard.model.ts

import { CategoriaRiesgo, NivelRiesgo } from './riesgo.model';

export interface DashboardResumen {
  total_riesgos: number;
  total_controles: number;
  total_auditorias: number;
  total_hallazgos: number;
  total_no_conformidades: number;
}

export interface MapaRiesgoItem {
  codigo: string;
  nombre: string;
  categoria: CategoriaRiesgo;
  nivel_inherente: NivelRiesgo;
  controles_count: number;
  riesgo_residual: number;
  nivel_residual: NivelRiesgo;
}

export interface DashboardResponse {
  resumen: DashboardResumen;
  riesgos_por_nivel: Partial<Record<NivelRiesgo, number>>;
  riesgos_por_categoria: Partial<Record<CategoriaRiesgo, number>>;
  controles_por_tipo: Record<string, number>;
  controles_por_efectividad: Record<string, number>;
  auditorias_por_estado: Record<string, number>;
  hallazgos_por_severidad: Record<string, number>;
  hallazgos_por_estado: Record<string, number>;
  mapa_riesgos: MapaRiesgoItem[];
}