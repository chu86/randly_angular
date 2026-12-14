import {Component, ChangeDetectionStrategy} from '@angular/core';
import {AuthService} from "./auth/services/auth.service";

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent {
  constructor(public authService: AuthService) {
  }
}
