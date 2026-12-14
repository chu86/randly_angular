import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ToastService } from '../../service/toast.service';
import { NgClass } from '@angular/common';

@Component({
    selector: 'app-toast-container',
    templateUrl: './toast-container.component.html',
    styleUrls: ['./toast-container.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgClass]
})
export class ToastContainerComponent {
  constructor(public toastService: ToastService) {}
}
