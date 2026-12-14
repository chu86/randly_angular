import { Injectable } from '@angular/core';
import { doc, Firestore, getDoc } from '@angular/fire/firestore';

/**
 * Reads the list of people who may use the app. It is maintained in the Firebase console: the collection
 * `allowed-users` contains one document per person, with the lowercase email address as its id.
 * The list is enforced by firestore.rules, the app only uses it to give feedback.
 */
@Injectable({
  providedIn: 'root'
})
export class AllowedUserService {

  constructor(private firestore: Firestore) {
  }

  public async isAllowed(email: string | null): Promise<boolean> {
    if (!email) {
      return false;
    }
    const snapshot = await getDoc(doc(this.firestore, 'allowed-users', email.toLowerCase()));
    return snapshot.exists();
  }
}
