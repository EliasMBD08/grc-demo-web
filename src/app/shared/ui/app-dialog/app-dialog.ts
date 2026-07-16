import { Component, input, model, output } from '@angular/core';
import { PIcon } from '@primeicons/angular/p-icon';

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

@Component({
  selector: 'app-dialog',
  imports: [PIcon],
  templateUrl: './app-dialog.html',
})
export class AppDialog {
  visible       = model<boolean>(false);
  header        = input<string>();
  size          = input<DialogSize>('md');
  modal         = input<boolean>(true);
  closable      = input<boolean>(true);
  closeOnEscape = input<boolean>(true);

  closed = output<void>();

  readonly sizeClass: Record<DialogSize, string> = {
    sm:   'max-w-sm',
    md:   'max-w-md',
    lg:   'max-w-lg',
    xl:   'max-w-2xl',
    full: 'max-w-[95vw] max-h-[95vh]',
  };

  close() {
    this.visible.set(false);
    this.closed.emit();
  }

  onBackdropClick() {
    if (this.closable()) this.close();
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.closeOnEscape() && this.closable()) {
      this.close();
    }
  }
}
