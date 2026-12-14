import { Component, inject } from '@angular/core';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-toast',
  template: `
    <div class="toasts" aria-live="polite">
      @for (t of notifications.toasts(); track t.id) {
        <div class="toast" [class]="t.kind" role="status" (click)="notifications.dismiss(t.id)">{{ t.message }}</div>
      }
    </div>
  `,
})
export class ToastComponent {
  readonly notifications = inject(NotificationService);
}
