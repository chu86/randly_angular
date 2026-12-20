import {Component, ChangeDetectionStrategy} from '@angular/core';
import { HeaderComponent } from './layout/components/header/header.component';
import { RouterOutlet } from '@angular/router';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';
import { LoadingComponent } from './shared/components/loading/loading.component';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [HeaderComponent, RouterOutlet, ToastContainerComponent, LoadingComponent]
})
export class AppComponent {
}
