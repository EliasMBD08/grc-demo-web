import { Component, inject } from '@angular/core';
import { PIcon } from '@primeicons/angular/p-icon';
import { ToastService, ToastMessage } from './toast.service';

@Component({
  selector: 'app-toast',
  imports: [PIcon],
  templateUrl: './toast.html',
})
export class Toast {
  readonly toast = inject(ToastService);

  // Nombre plano del icono (PrimeIcons v22 — se pasa a [pIcon])
  readonly iconMap: Record<string, string> = {
    success: 'check-circle',
    info:    'info-circle',
    warning: 'exclamation-triangle',
    error:   'times-circle',
  };

  readonly colorMap: Record<string, { bg: string; border: string; icon: string; text: string }> = {
    success: { bg: 'bg-green-50', border: 'border-green-400', icon: 'text-green-500', text: 'text-green-800' },
    info:    { bg: 'bg-sky-50',   border: 'border-sky-400',   icon: 'text-sky-500',   text: 'text-sky-800'   },
    warning: { bg: 'bg-amber-50', border: 'border-amber-400', icon: 'text-amber-500', text: 'text-amber-800' },
    error:   { bg: 'bg-red-50',   border: 'border-red-400',   icon: 'text-red-500',   text: 'text-red-800'   },
  };

  getColors(severity: string) {
    return this.colorMap[severity] ?? this.colorMap['info'];
  }

  trackById(_: number, msg: ToastMessage) { return msg.id; }
}
