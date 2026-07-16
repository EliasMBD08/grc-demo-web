// src/app/features/auth/register/register.component.ts
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormField } from '@angular/forms/signals';
import {
  email as emailValidator,
  form,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { Auth, RegisterRequest } from '../../../core/services/auth';
import { ToastService } from '../../../shared/ui/toast/toast.service';

@Component({
  selector: 'app-register',
  imports: [FormField, RouterLink],
  templateUrl: './register.html',
})
export default class Register {
  private auth = inject(Auth);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly submitting = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly year = new Date().getFullYear();

  private readonly registerModel = signal<RegisterRequest & { confirmPassword: string }>({
    email: '',
    nombre: '',
    password: '',
    confirmPassword: '',
  });

  readonly registerForm = form(this.registerModel, (s) => {
    required(s.email, { message: 'El correo electrónico es requerido' });
    emailValidator(s.email, { message: 'Ingresa un correo electrónico válido' });
    required(s.nombre, { message: 'Tu nombre es requerido' });
    minLength(s.nombre, 2, { message: 'Mínimo 2 caracteres' });
    maxLength(s.nombre, 200, { message: 'Máximo 200 caracteres' });
    required(s.password, { message: 'La contraseña es requerida' });
    minLength(s.password, 8, { message: 'Mínimo 8 caracteres' });
    maxLength(s.password, 128, { message: 'Máximo 128 caracteres' });
    required(s.confirmPassword, { message: 'Confirma tu contraseña' });
  });

  // Validador cruzado: las contraseñas deben coincidir.
  readonly passwordsMatch = computed(
    () => this.registerModel().password === this.registerModel().confirmPassword,
  );

  readonly canSubmit = computed(() => this.registerForm().valid() && this.passwordsMatch());

  // ──────────────── Clases dinámicas para inputs ────────────────
  readonly emailClass = computed(() =>
    this.fieldClasses(this.registerForm.email().touched() && this.registerForm.email().invalid()),
  );
  readonly nombreClass = computed(() =>
    this.fieldClasses(this.registerForm.nombre().touched() && this.registerForm.nombre().invalid()),
  );
  readonly passwordClass = computed(() =>
    this.fieldClasses(this.registerForm.password().touched() && this.registerForm.password().invalid()),
  );
  readonly confirmClass = computed(() => {
    const touched = this.registerForm.confirmPassword().touched();
    const invalid = this.registerForm.confirmPassword().invalid();
    const mismatch = touched && !this.passwordsMatch();
    return this.fieldClasses(invalid || mismatch);
  });

  private fieldClasses(hasError: boolean): string {
    return `${this.baseInput} ${hasError ? 'border-red-400/60' : 'border-white/15 hover:border-white/30'}`;
  }

  private readonly baseInput =
    'w-full px-4 py-2.5 bg-white/8 border rounded-lg text-white placeholder-slate-500 ' +
    'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ' +
    'transition-colors duration-150 text-sm';

  onSubmit(event: Event): void {
    event.preventDefault();
    this.registerForm().markAsTouched();

    if (!this.passwordsMatch()) {
      this.errorMsg.set('Las contraseñas no coinciden.');
      return;
    }

    if (this.registerForm().invalid()) {
      this.errorMsg.set(null);
      return;
    }

    this.submitting.set(true);
    this.errorMsg.set(null);

    const m = this.registerModel();
    this.auth
      .register({
        email: m.email.toLowerCase().trim(),
        nombre: m.nombre.trim(),
        password: m.password,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.toast.success('Cuenta creada', `Ya puedes iniciar sesión con ${m.email}`);
          this.router.navigate(['/login'], {
            queryParams: { registrado: m.email },
          });
        },
        error: (err: { error?: { detail?: string; code?: string } }) => {
          this.submitting.set(false);
          if (err.error?.code === 'auth_error') {
            this.errorMsg.set('Este correo ya está registrado.');
          } else {
            this.errorMsg.set(err.error?.detail ?? 'No se pudo crear la cuenta.');
          }
        },
      });
  }
}