import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { Control, ControlCreate, ControlUpdate } from '../models/control.model';

@Service()
export class ControlesService {
  private api = inject(Api);
  private readonly base = 'controles';

  listar(riesgoId?: string): Observable<Control[]> {
    const params = riesgoId ? { riesgo_id: riesgoId } : undefined;
    return this.api.get<Control[]>(this.base, params);
  }

  obtener(id: string): Observable<Control> {
    return this.api.get<Control>(`${this.base}/${id}`);
  }

  crear(payload: ControlCreate): Observable<Control> {
    return this.api.post<Control>(this.base, payload);
  }

  actualizar(id: string, payload: ControlUpdate): Observable<Control> {
    return this.api.patch<Control>(`${this.base}/${id}`, payload);
  }

  eliminar(id: string): Observable<Control> {
    // Soft-delete: backend devuelve Control con activo=false.
    return this.api.delete<Control>(`${this.base}/${id}`);
  }
}