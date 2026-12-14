import {Injectable, OnDestroy} from '@angular/core';
import {GoogleAuthProvider} from 'firebase/auth';
import {Auth, authState, signInWithPopup, signOut, User} from "@angular/fire/auth";
import {Router} from "@angular/router";
import {BehaviorSubject, Observable, Subscription} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class AuthService implements OnDestroy {
  public user: User | null | undefined;
  public userSubscription: Subscription | undefined;
  public authState$;
  private _initialized: BehaviorSubject<User | null | undefined> = new BehaviorSubject<User | null | undefined>(undefined);
  public initialized$: Observable<User | null | undefined> = this._initialized.asObservable();

  public constructor(
    public auth: Auth,
    private router: Router,
  ) {
    this.authState$ = authState(auth)
    this.userSubscription = this.authState$.subscribe((aUser: User | null) => {
      //handle user state changes here. Note, that user will be null if there is no currently logged in user.
      this.user = aUser;
      this._initialized.next(this.user);
    })
  }

  public googleLogin(): Promise<void> {
    return this.googleSigninPopup(new GoogleAuthProvider());
  }

  public async logout(): Promise<void> {
    // leave the page first, as it may still be listening to data that needs a login
    await this.router.navigateByUrl('/');
    return signOut(this.auth)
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

  private googleSigninPopup(provider: GoogleAuthProvider): Promise<void> {
    return signInWithPopup(this.auth, provider)
      .then(() => {
        console.log('You have been successfully logged in!');
      })
      .catch((error) => {
        console.log(error);
      });
  }

  ngOnDestroy(): void {
    this.userSubscription?.unsubscribe();
  }
}
