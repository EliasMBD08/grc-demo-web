// src/app/features/auth/login/login.component.ts
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormField, email as emailValidator, form, required } from '@angular/forms/signals';
import { Auth, LoginRequest } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  imports: [FormField, RouterLink],
  templateUrl: './login.html',
})
export default class Login {
  private auth = inject(Auth);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly isLoading = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly successMsg = signal<string | null>(null);
  readonly year = new Date().getFullYear();

  constructor() {
    // Si llegamos desde /register?registrado=email, mostramos un banner verde.
    const registrado = this.route.snapshot.queryParamMap.get('registrado');
    if (registrado) {
      this.successMsg.set(`Cuenta creada: ${registrado}. Ya puedes iniciar sesión.`);
    }
  }

  // El modelo es un WritableSignal — form() lo requiere explícitamente
  private readonly loginModel = signal<LoginRequest>({ email: '', password: '' });

  readonly loginForm = form(this.loginModel, (s) => {
    required(s.email, { message: 'El correo electrónico es requerido' });
    emailValidator(s.email, { message: 'Ingresa un correo electrónico válido' });
    required(s.password, { message: 'La contraseña es requerida' });
  });

  // Clases dinámicas para inputs basadas en el estado del campo
  readonly emailInputClass = computed(() => {
    const hasError = this.loginForm.email().touched() && this.loginForm.email().invalid();
    return `${this.baseInput} ${hasError ? 'border-red-400/60' : 'border-white/15 hover:border-white/30'}`;
  });

  readonly passwordInputClass = computed(() => {
    const hasError = this.loginForm.password().touched() && this.loginForm.password().invalid();
    return `${this.baseInput} ${hasError ? 'border-red-400/60' : 'border-white/15 hover:border-white/30'}`;
  });

  private readonly baseInput =
    'w-full px-4 py-2.5 bg-white/8 border rounded-lg text-white placeholder-slate-500 ' +
    'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ' +
    'transition-colors duration-150 text-sm';

  onSubmit(event: Event): void {
    event.preventDefault();

    this.loginForm().markAsTouched();

    if (this.loginForm().invalid()) return;

    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.auth.login(this.loginModel()).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err: { error?: { detail?: string; message?: string } }) => {
        this.isLoading.set(false);
        this.errorMsg.set(
          err.error?.detail ??
            err.error?.message ??
            'Credenciales incorrectas. Intenta de nuevo.',
        );
      },
    });
  }
}