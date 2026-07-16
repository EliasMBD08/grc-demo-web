import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import {
  Auditoria,
  AuditoriaCambiarEstado,
  AuditoriaCreate,
  AuditoriaUpdate,
} from '../models/auditoria.model';

@Service()
export class AuditoriasService {
  private api = inject(Api);
  private readonly base = 'auditorias';

  listar(): Observable<Auditoria[]> {
    return this.api.get<Auditoria[]>(this.base);
  }

  obtener(id: string): Observable<Auditoria> {
    return this.api.get<Auditoria>(`${this.base}/${id}`);
  }

  crear(payload: AuditoriaCreate): Observable<Auditoria> {
    return this.api.post<Auditoria>(this.base, payload);
  }

  actualizar(id: string, payload: AuditoriaUpdate): Observable<Auditoria> {
    return this.api.patch<Auditoria>(`${this.base}/${id}`, payload);
  }

  cambiarEstado(id: string, payload: AuditoriaCambiarEstado): Observable<Auditoria> {
    return this.api.post<Auditoria>(`${this.base}/${id}/estado`, payload);
  }
}