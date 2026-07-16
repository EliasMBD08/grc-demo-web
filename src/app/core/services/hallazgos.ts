import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { Hallazgo, HallazgoCreate, HallazgoUpdate } from '../models/hallazgo.model';

export interface HallazgoFiltros {
  auditoria_id?: string;
  control_id?: string;
}

@Service()
export class HallazgosService {
  private api = inject(Api);
  private readonly base = 'hallazgos';

  listar(filtros?: HallazgoFiltros): Observable<Hallazgo[]> {
    const params: Record<string, string> = {};
    if (filtros?.auditoria_id) params['auditoria_id'] = filtros.auditoria_id;
    if (filtros?.control_id) params['control_id'] = filtros.control_id;
    const hasParams = Object.keys(params).length > 0;
    return this.api.get<Hallazgo[]>(this.base, hasParams ? params : undefined);
  }

  obtener(id: string): Observable<Hallazgo> {
    return this.api.get<Hallazgo>(`${this.base}/${id}`);
  }

  crear(payload: HallazgoCreate): Observable<Hallazgo> {
    return this.api.post<Hallazgo>(this.base, payload);
  }

  actualizar(id: string, payload: HallazgoUpdate): Observable<Hallazgo> {
    return this.api.patch<Hallazgo>(`${this.base}/${id}`, payload);
  }

  iniciarTratamiento(id: string): Observable<Hallazgo> {
    return this.api.post<Hallazgo>(`${this.base}/${id}/tratamiento`, {});
  }

  cerrar(id: string): Observable<Hallazgo> {
    return this.api.post<Hallazgo>(`${this.base}/${id}/cerrar`, {});
  }
}