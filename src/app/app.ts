import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Auth } from './core/services/auth';
import { Toast } from './shared/ui/toast/toast';
import { ConfirmDialog } from './shared/ui/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Toast, ConfirmDialog],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private auth = inject(Auth);

  ngOnInit(): void {
    this.auth.initSession();
  }
}