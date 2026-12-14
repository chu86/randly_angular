import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {LoginContainer} from "./components/login-container/login-container.component";

@NgModule({
  declarations: [
    LoginContainer
  ],
  imports: [
    CommonModule,
  ],
  exports: [LoginContainer]
})
export class AuthenticationModule {
}
