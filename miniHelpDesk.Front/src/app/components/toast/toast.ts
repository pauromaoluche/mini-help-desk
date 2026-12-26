import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast-service';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.html',
})
export class Toast {
  readonly notifications = inject(ToastService);
}
