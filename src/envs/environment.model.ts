// src/envs/environment.model.ts
// Interfaz compartida por todos los archivos de entorno.
// Separada para evitar ciclos cuando fileReplacements sustituye environment.ts.
export interface Environment {
  production: boolean;
  apiUrl: string;
}
