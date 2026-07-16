import { Injectable, signal } from '@angular/core';

export type ToastSeverity = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  severity: ToastSeverity;
  summary: string;
  detail?: string;
  life?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly messages = signal<ToastMessage[]>([]);

  private add(msg: Omit<ToastMessage, 'id'>) {
    const id = crypto.randomUUID();
    this.messages.update(msgs => [...msgs, { ...msg, id }]);
    if ((msg.life ?? 3000) > 0) {
      setTimeout(() => this.remove(id), msg.life ?? 3000);
    }
  }

  success(summary: string, detail?: string, life = 3000) {
    this.add({ severity: 'success', summary, detail, life });
  }

  info(summary: string, detail?: string, life = 4000) {
    this.add({ severity: 'info', summary, detail, life });
  }

  warning(summary: string, detail?: string, life = 5000) {
    this.add({ severity: 'warning', summary, detail, life });
  }

  error(summary: string, detail?: string, life = 0) {
    this.add({ severity: 'error', summary, detail, life });
  }

  remove(id: string) {
    this.messages.update(msgs => msgs.filter(m => m.id !== id));
  }

  clear() { this.messages.set([]); }
}
