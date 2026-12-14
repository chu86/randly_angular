import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {LoginContainer} from "./components/login-container/login-container.component";
import {AngularSvgIconModule} from "angular-svg-icon";
import {AngularSvgIconPreloaderModule} from "angular-svg-icon-preloader";

@NgModule({
  declarations: [
    LoginContainer
  ],
  imports: [
    CommonModule,
    AngularSvgIconModule.forRoot(), // angular-svg-icon library module
    AngularSvgIconPreloaderModule.forRoot({
      configUrl: './assets/icons.json',
    }),
  ],
  exports: [LoginContainer]
})
export class AuthenticationModule {
}
