import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from "../../services/auth.service";
import { Router } from "@angular/router";
import { NgbDropdown, NgbDropdownToggle, NgbDropdownMenu, NgbDropdownItem } from '@ng-bootstrap/ng-bootstrap';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'app-user-quick',
    templateUrl: './user-quick.component.html',
    styleUrls: ['./user-quick.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbDropdown, NgbDropdownToggle, NgbDropdownMenu, NgbDropdownItem, NgxBootstrapIconsModule, AsyncPipe]
})
export class UserQuickComponent {

  public constructor(public authService: AuthService,
    public router: Router) {
  }

  onProfileActivated() {
    this.router.navigate(['profile']);
  }

  onLoginActivated() {
    // on the home page, this keeps the page to return to after the login
    this.router.navigate(['/'], { queryParamsHandling: 'preserve' });
  }
}
