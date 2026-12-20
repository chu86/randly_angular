import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { UserQuickComponent } from '../../../auth/components/user-quick/user-quick.component';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, UserQuickComponent]
})
export class HeaderComponent {
  private router = inject(Router);

  /** The start page continues the header in the same colour, so the header has no shadow there. */
  public isStartPage = toSignal(this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    map(event => event.urlAfterRedirects.split(/[?#]/)[0] === '/')
  ), { initialValue: false });
}
