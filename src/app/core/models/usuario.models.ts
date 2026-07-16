// src/app/core/models/usuario.models.ts

export type RolUsuario = 'auditor' | 'admin';

export interface UsuarioResponse {
  id: string;
  email: string;
  nombre: string;
  rol: RolUsuario;
  activo: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: 'bearer';
  expires_in_minutes: number;
}

export interface TokenPayload {
  sub: string;
  email: string;
  exp: number;
}