// src/envs/environment.ts  (producción — reemplazado en desarrollo por environment.dev.ts)
import { Environment } from './environment.model';

export const environment: Environment = {
  production: true,
  apiUrl: 'http://localhost:8000',
};
