import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from 'src/app/auth/services/auth.service';
import { MetaService } from 'src/app/shared/service/meta.service';
import { RouterLink } from '@angular/router';
import { LoginContainer } from '../../../auth/components/login-container/login-container.component';

@Component({
    selector: 'app-start',
    templateUrl: './start.component.html',
    styleUrls: ['./start.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, LoginContainer]
})
export class StartComponent implements OnInit {

  constructor(public authService: AuthService,
    private metaDataService: MetaService) {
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
