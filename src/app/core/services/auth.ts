import { Service, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { Api } from './api';
import { TokenPayload, TokenResponse, UsuarioResponse } from '../models/usuario.models';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  nombre: string;
  password: string;
}

const STORAGE_KEY = 'grc_token';

@Service()
export class Auth {
  private api = inject(Api);
  private router = inject(Router);

  readonly currentUser = signal<UsuarioResponse | null>(null);

  // Fallback a localStorage durante la restauración inicial (antes de /me).
  readonly isLoggedIn = computed(
    () => this.currentUser() !== null || localStorage.getItem(STORAGE_KEY) !== null,
  );

  readonly nombre   = computed(() => this.currentUser()?.nombre ?? '');
  readonly email    = computed(() => this.currentUser()?.email ?? '');
  readonly rol      = computed(() => this.currentUser()?.rol ?? null);

  login(credentials: LoginRequest) {
    return this.api.post<TokenResponse>('auth/login', credentials).pipe(
      tap((res) => this.saveToken(res)),
      switchMap(() => this.me()),
    );
  }

  // POST /auth/register — devuelve UsuarioResponse (sin token).
  // Tras éxito el usuario debe hacer login manual.
  register(payload: RegisterRequest) {
    return this.api.post<UsuarioResponse>('auth/register', payload);
  }

  me() {
    return this.api
      .get<UsuarioResponse>('auth/me')
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  // Llamar al inicio de la app para restaurar la sesión si hay token guardado.
  initSession(): void {
    if (!this.getToken()) return;
    this.me()
      .pipe(
        catchError(() => {
          this.clearLocal();
          return EMPTY;
        }),
      )
      .subscribe();
  }

  // Logout silencioso: limpia localStorage + estado + navega a /login.
  // NO llama a ningún endpoint (el backend GRC demo no tiene /auth/logout).
  logout(): void {
    this.clearLocal();
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEY);
  }

  hasRol(rol: 'auditor' | 'admin'): boolean {
    return this.rol() === rol;
  }

  saveToken(res: TokenResponse): void {
    localStorage.setItem(STORAGE_KEY, res.access_token);
  }

  private clearLocal(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.currentUser.set(null);
  }

  private decodeToken(token: string): TokenPayload | null {
    try {
      return JSON.parse(atob(token.split('.')[1])) as TokenPayload;
    } catch {
      return null;
    }
  }
}