import {EnvironmentInjector, Injectable, runInInjectionContext} from '@angular/core';
import { addDoc, collectionData, deleteDoc, Firestore, getDoc } from "@angular/fire/firestore";
// these only build references and don't need AngularFire
import { collection, doc, query, where } from "firebase/firestore";
import {from, map, Observable} from "rxjs";
import {Invite} from "../models/share.model";

@Injectable({
  providedIn: 'root'
})
export class InviteService {

  constructor(public firestore: Firestore,
    private injector: EnvironmentInjector) {
  }

  public get(id: string): Observable<Invite | undefined> {
    const path = doc(this.firestore, `invite/${id}`);
    return from(this.run(() => getDoc(path))).pipe(map(docSnap =>
      docSnap.exists() ? { ...docSnap.data(), id: docSnap.id } as Invite : undefined))
  }

  public getByListId(listId: string): Observable<Invite[]> {
    const collection1 = collection(this.firestore, 'invite');
    const whereCondition = where('listId', '==', listId);
    const queryVar = query(collection1, whereCondition);
    return this.run(() => collectionData(queryVar, {idField: 'id'})) as Observable<Invite[]>;
  }

  public async add(document: Invite): Promise<string> {
    const path = `invite`;
    const collection1 = collection(this.firestore, path);
    const docRef = await this.run(() => addDoc(collection1, document));
    console.log("Document written with ID: ", docRef.id);
    return docRef.id;
  }

  public async delete(document: Invite): Promise<void> {
    const path = doc(this.firestore, `invite/${document.id}`);
    await this.run(() => deleteDoc(path)).then(() => {
      console.log('document deleted.')
    });
  }

  /** AngularFire can only notify Angular about results if it is called within an injection context. */
  private run<T>(call: () => T): T {
    return runInInjectionContext(this.injector, call);
  }
}
