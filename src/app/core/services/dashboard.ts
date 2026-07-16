import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { DashboardResponse } from '../models/dashboard.model';

@Service()
export class DashboardService {
  private api = inject(Api);
  private readonly base = 'dashboard';

  obtener(): Observable<DashboardResponse> {
    return this.api.get<DashboardResponse>(this.base);
  }
}