import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from 'src/app/auth/services/auth.service';
import { MetaService } from 'src/app/shared/service/meta.service';
import { RouterLink } from '@angular/router';
import { PotComponent } from '../../../shared/components/pot/pot.component';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';
import { LoginContainer } from '../../../auth/components/login-container/login-container.component';

@Component({
    selector: 'app-start',
    templateUrl: './start.component.html',
    styleUrls: ['./start.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, LoginContainer, PotComponent, NgxBootstrapIconsModule]
})
export class StartComponent implements OnInit {

  constructor(public authService: AuthService,
    private metaDataService: MetaService) {
  }

  /** Uses the first name only, as the full name is too long for a greeting. */
  get greeting(): string {
    const firstName = this.authService.user?.displayName?.trim().split(/\s+/)[0];
    return firstName ? `Salü ${firstName}` : 'Salü';
  }

  ngOnInit(): void {
    this.updateMetaData()
  }

  updateMetaData() {
    this.metaDataService.updateMetadata({
        title: "Login"
    });
  }
}
