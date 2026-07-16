// src/envs/environment.dev.ts  (desarrollo — sustituye environment.ts vía fileReplacements)
// No importa de environment.ts para evitar ciclo circular en el reemplazo de archivos.
import { Environment } from './environment.model';

export const environment: Environment = {
  production: false,
  apiUrl: 'http://127.0.0.1:8000',
};
