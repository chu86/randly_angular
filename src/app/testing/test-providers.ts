import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentProviders, Provider } from '@angular/core';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { of } from 'rxjs';
import { AuthService } from '../auth/services/auth.service';
import { BasicListService } from '../list/services/basic-list.service';
import { InviteService } from '../list/services/invite.service';
import { UserListService } from '../list/services/user-list.service';

/** Stubs for everything that would otherwise talk to Firebase or the network. */
export function testProviders(): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(),
    provideHttpClientTesting(),
    NgbActiveModal,
    {
      provide: AuthService,
      useValue: { user: null, authState$: of(null), initialized$: of(null), isAuthenticated: () => false }
    },
    {
      provide: BasicListService,
      useValue: {
        getUserCollections: () => of([]),
        getCollectionDocument: () => of({ id: 'list', name: 'List' }),
        getListItems: () => of([]),
        getItemDocument: () => of({ id: 'item', name: 'Item' }),
        getItemList: () => of([]),
        filterSortListItems: (items: unknown[] | null | undefined) => items ?? [],
      }
    },
    { provide: UserListService, useValue: { getUserListIds: () => of([]), getAllForUser: () => of([]) } },
    { provide: InviteService, useValue: { get: () => of(undefined) } },
  ];
}

/** A real Firebase app for a project that doesn't exist. Never use the live configuration in tests. */
export function testFirebaseProviders(): EnvironmentProviders[] {
  return [
    provideFirebaseApp(() => initializeApp({ projectId: 'demo-randly-test', apiKey: 'test', appId: 'test' })),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
  ];
}
