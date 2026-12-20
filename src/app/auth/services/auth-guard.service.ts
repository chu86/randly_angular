import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "./auth.service";
import { map } from "rxjs";

/** Sends visitors to the login on the home page, which returns them to the requested page afterwards. */
export function authenticationGuard(): CanActivateFn {
    return (_route, state) => {
      const authService: AuthService = inject(AuthService);
      const routerService: Router = inject(Router);
      
      return authService.authState$.pipe(map((user => {
        if (user){
          return true;
        }
        return routerService.createUrlTree(['/'], { queryParams: { returnUrl: state.url } });
      })))
    };
  }