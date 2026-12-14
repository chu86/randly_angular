import {EnvironmentInjector, Injectable, OnDestroy, runInInjectionContext} from '@angular/core';
import {GoogleAuthProvider} from 'firebase/auth';
import {Auth, authState, signInWithPopup, signOut, User} from "@angular/fire/auth";
import {Router} from "@angular/router";
import {BehaviorSubject, from, map, Observable, of, Subscription, switchMap} from "rxjs";
import {ToastService} from "../../shared/service/toast.service";
import {AllowedUserService} from "./allowed-user.service";

@Injectable({
  providedIn: 'root'
})
export class AuthService implements OnDestroy {
  public user: User | null | undefined;
  public userSubscription: Subscription | undefined;
  /** Emits the logged-in user, or null for visitors and for accounts that are not on the list of allowed users. */
  public authState$: Observable<User | null>;
  private _initialized: BehaviorSubject<User | null | undefined> = new BehaviorSubject<User | null | undefined>(undefined);
  public initialized$: Observable<User | null | undefined> = this._initialized.asObservable();
  private check: { uid: string, allowed: Promise<boolean> } | undefined;

  public constructor(
    public auth: Auth,
    private router: Router,
    private allowedUserService: AllowedUserService,
    private toastService: ToastService,
    private injector: EnvironmentInjector,
  ) {
    this.authState$ = authState(auth).pipe(switchMap(aUser => {
      return aUser ? from(this.checkUser(aUser)).pipe(map(allowed => allowed ? aUser : null)) : of(null);
    }));
    this.userSubscription = this.authState$.subscribe((aUser: User | null) => {
      //handle user state changes here. Note, that user will be null if there is no currently logged in user.
      this.user = aUser;
      this._initialized.next(this.user);
    })
  }

  /** Returns whether the user is logged in and allowed to use the app. */
  public googleLogin(): Promise<boolean> {
    return this.googleSigninPopup(new GoogleAuthProvider());
  }

  public async logout(): Promise<void> {
    // leave the page first, as it may still be listening to data that needs a login
    await this.router.navigateByUrl('/');
    this.check = undefined;
    return this.run(() => signOut(this.auth))
      .then(() => {
        console.log('You have been successfully signed out!');
      })
      .catch((error) => {
        console.log(error);
      });
  }

  public isAuthenticated(): boolean {
    return this.user != null && this.user.uid != null;
  }

  private googleSigninPopup(provider: GoogleAuthProvider): Promise<boolean> {
    return this.run(() => signInWithPopup(this.auth, provider))
      .then(({user}) => this.checkUser(user))
      .catch((error) => this.onLoginFailed(error));
  }

  private onLoginFailed(error: { code?: string }): boolean {
    console.log(error);
    // Firebase refuses to create new accounts while sign-up is disabled in the console
    if (error.code === 'auth/admin-restricted-operation') {
      this.showNotAllowed();
    }
    return false;
  }

  private showNotAllowed(): void {
    this.toastService.show('Dis Konto isch nid freigschaute.', 'danger', 5000);
  }

  /** The result is shared, so that each login is only checked and reported once. */
  private checkUser(user: User): Promise<boolean> {
    if (this.check?.uid !== user.uid) {
      this.check = {uid: user.uid, allowed: this.loadAllowed(user)};
    }
    return this.check.allowed;
  }

  private async loadAllowed(user: User): Promise<boolean> {
    try {
      if (await this.allowedUserService.isAllowed(user.email)) {
        return true;
      }
      this.showNotAllowed();
      await this.run(() => signOut(this.auth));
    } catch (error) {
      console.error('Login could not be checked.', error);
      this.toastService.show('Ds Login het nid chönne prüeft wärde. Probiers speter nomau.', 'danger', 5000);
    }
    this.check = undefined;
    return false;
  }

  ngOnDestroy(): void {
    this.userSubscription?.unsubscribe();
  }

  /** AngularFire can only notify Angular about results if it is called within an injection context. */
  private run<T>(call: () => T): T {
    return runInInjectionContext(this.injector, call);
  }
}
