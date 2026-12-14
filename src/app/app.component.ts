import {Component, ChangeDetectionStrategy} from '@angular/core';
import {AuthService} from "./auth/services/auth.service";
import { HeaderComponent } from './layout/components/header/header.component';
import { RouterOutlet } from '@angular/router';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [HeaderComponent, RouterOutlet, ToastContainerComponent, AsyncPipe]
})
export class AppComponent {
  constructor(public authService: AuthService) {
  }
}
