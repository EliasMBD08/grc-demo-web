import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  header?: string;
  message: string;
  acceptLabel?: string;
  rejectLabel?: string;
  severity?: 'primary' | 'danger' | 'warning';
  icon?: string;
  onAccept: () => void;
  onReject?: () => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly options = signal<ConfirmOptions | null>(null);
  readonly visible = signal<boolean>(false);

  confirm(opts: ConfirmOptions) {
    this.options.set(opts);
    this.visible.set(true);
  }

  accept() {
    this.options()?.onAccept();
    this.close();
  }

  reject() {
    this.options()?.onReject?.();
    this.close();
  }

  close() {
    this.visible.set(false);
    setTimeout(() => this.options.set(null), 300);
  }
}
