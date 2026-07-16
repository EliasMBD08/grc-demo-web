import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import {
  Riesgo,
  RiesgoCambiarEstado,
  RiesgoCreate,
  RiesgoEvaluar,
  RiesgoUpdate,
} from '../models/riesgo.model';

@Service()
export class RiesgosService {
  private api = inject(Api);
  private readonly base = 'riesgos';

  listar(): Observable<Riesgo[]> {
    return this.api.get<Riesgo[]>(this.base);
  }

  obtener(id: string): Observable<Riesgo> {
    return this.api.get<Riesgo>(`${this.base}/${id}`);
  }

  crear(payload: RiesgoCreate): Observable<Riesgo> {
    return this.api.post<Riesgo>(this.base, payload);
  }

  actualizar(id: string, payload: RiesgoUpdate): Observable<Riesgo> {
    return this.api.patch<Riesgo>(`${this.base}/${id}`, payload);
  }

  eliminar(id: string): Observable<void> {
    return this.api.delete<void>(`${this.base}/${id}`);
  }

  evaluar(id: string, payload: RiesgoEvaluar): Observable<Riesgo> {
    return this.api.post<Riesgo>(`${this.base}/${id}/evaluar`, payload);
  }

  cambiarEstado(id: string, payload: RiesgoCambiarEstado): Observable<Riesgo> {
    return this.api.post<Riesgo>(`${this.base}/${id}/estado`, payload);
  }
}