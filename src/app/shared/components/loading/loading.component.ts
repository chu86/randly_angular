import { Component } from '@angular/core';
import { PotComponent } from '../pot/pot.component';

/** A simmering pot, shown after a short delay so that it doesn't flicker when data loads quickly. */
@Component({
    selector: 'app-loading',
    templateUrl: './loading.component.html',
    styleUrls: ['./loading.component.scss'],
    imports: [PotComponent]
})
export class LoadingComponent {
}
