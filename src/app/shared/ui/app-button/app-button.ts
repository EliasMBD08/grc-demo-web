import { Component, input, output, computed } from '@angular/core';
import { PIcon } from '@primeicons/angular/p-icon';

export type ButtonSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'contrast';
export type ButtonSize     = 'sm' | 'md' | 'lg';
export type ButtonVariant  = 'filled' | 'outlined' | 'text';

@Component({
  selector: 'app-button',
  templateUrl: './app-button.html',
  imports: [PIcon]
})
export class AppButton {
  label       = input<string>();
  icon        = input<string>();
  iconPos     = input<'left' | 'right'>('left');
  severity    = input<ButtonSeverity>('primary');
  size        = input<ButtonSize>('sm');
  variant     = input<ButtonVariant>('filled');
  loading     = input<boolean>(false);
  iconLoading = input<boolean>(false);
  disabled    = input<boolean>(false);
  fluid       = input<boolean>(false);
  type        = input<'button' | 'submit' | 'reset'>('button');
  rounded     = input<boolean>(false);

  clicked = output<MouseEvent>();

  // loading → spinner izquierda, botón deshabilitado
  // iconLoading → spinner donde iría el ícono, botón sigue activo
  readonly leftSlot = computed<'spinner' | 'icon' | null>(() => {
    if (this.loading()) return 'spinner';
    if (this.iconPos() !== 'left') return null;
    if (this.iconLoading()) return 'spinner';
    return this.icon() ? 'icon' : null;
  });

  readonly rightSlot = computed<'spinner' | 'icon' | null>(() => {
    if (this.loading()) return null;
    if (this.iconPos() !== 'right') return null;
    if (this.iconLoading()) return 'spinner';
    return this.icon() ? 'icon' : null;
  });

  readonly spinnerClass = computed(() => ({
    sm: 'animate-spin text-xs',
    md: 'animate-spin text-sm',
    lg: 'animate-spin',
  }[this.size()]));

  onClick(event: MouseEvent) {
    if (!this.loading() && !this.disabled()) this.clicked.emit(event);
  }

  get classes(): string {
    const base = 'inline-flex items-center justify-center gap-2 font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 cursor-pointer select-none';

    const sizes: Record<ButtonSize, string> = {
      sm: 'px-2 py-1 text-xs rounded',
      md: 'px-3 py-1.5 text-sm rounded-md',
      lg: 'px-4 py-2 text-base rounded-lg',
    };

    const filled: Record<ButtonSeverity, string> = {
      primary:  'bg-primary text-white hover:bg-primary-hover focus:ring-primary',
      secondary:'bg-secondary text-white hover:bg-secondary-hover focus:ring-secondary',
      success:  'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500',
      info:     'bg-sky-500 text-white hover:bg-sky-600 focus:ring-sky-400',
      warning:  'bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-400',
      danger:   'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
      contrast: 'bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-700',
    };
    const outlined: Record<ButtonSeverity, string> = {
      primary:  'border border-primary text-primary hover:bg-primary hover:text-white focus:ring-primary',
      secondary:'border border-secondary text-secondary hover:bg-secondary hover:text-white focus:ring-secondary',
      success:  'border border-green-600 text-green-600 hover:bg-green-600 hover:text-white focus:ring-green-500',
      info:     'border border-sky-500 text-sky-500 hover:bg-sky-500 hover:text-white focus:ring-sky-400',
      warning:  'border border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-white focus:ring-amber-400',
      danger:   'border border-red-600 text-red-600 hover:bg-red-600 hover:text-white focus:ring-red-500',
      contrast: 'border border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white focus:ring-gray-700',
    };
    const text: Record<ButtonSeverity, string> = {
      primary:  'text-primary hover:bg-primary/10 focus:ring-primary',
      secondary:'text-secondary hover:bg-secondary/10 focus:ring-secondary',
      success:  'text-green-600 hover:bg-green-50 focus:ring-green-500',
      info:     'text-sky-500 hover:bg-sky-50 focus:ring-sky-400',
      warning:  'text-amber-500 hover:bg-amber-50 focus:ring-amber-400',
      danger:   'text-red-600 hover:bg-red-50 focus:ring-red-500',
      contrast: 'text-gray-900 hover:bg-gray-100 focus:ring-gray-700',
    };

    const variantMap = { filled, outlined, text };
    const severityClass = variantMap[this.variant()][this.severity()];
    const stateClass    = (this.disabled() || this.loading()) ? 'opacity-60 cursor-not-allowed' : '';
    const fluidClass    = this.fluid()   ? 'w-full'        : '';
    const roundedClass  = this.rounded() ? '!rounded-full' : '';

    return [base, sizes[this.size()], severityClass, stateClass, fluidClass, roundedClass]
      .filter(Boolean).join(' ');
  }
}
