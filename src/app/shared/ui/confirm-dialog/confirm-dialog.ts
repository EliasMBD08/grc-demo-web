import { Component, inject, computed } from '@angular/core';
import { ConfirmDialogService } from './confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  readonly svc  = inject(ConfirmDialogService);
  readonly opts = computed(() => this.svc.options());
}
