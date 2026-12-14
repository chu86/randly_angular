import { EnvironmentInjector, Injectable, runInInjectionContext } from '@angular/core';
import { Firestore, getDoc } from '@angular/fire/firestore';
// these only build references and don't need AngularFire
import { doc } from 'firebase/firestore';

/**
 * Reads the list of people who may use the app. It is maintained in the Firebase console: the collection
 * `allowed-users` contains one document per person, with the lowercase email address as its id.
 * The list is enforced by firestore.rules, the app only uses it to give feedback.
 */
@Injectable({
  providedIn: 'root'
})
export class AllowedUserService {

  constructor(private firestore: Firestore,
    private injector: EnvironmentInjector) {
  }

  public async isAllowed(email: string | null): Promise<boolean> {
    if (!email) {
      return false;
    }
    const snapshot = await this.run(() => getDoc(doc(this.firestore, 'allowed-users', email.toLowerCase())));
    return snapshot.exists();
  }

  /** AngularFire can only notify Angular about results if it is called within an injection context. */
  private run<T>(call: () => T): T {
    return runInInjectionContext(this.injector, call);
  }
}
