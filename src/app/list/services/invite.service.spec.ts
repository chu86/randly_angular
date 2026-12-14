import { TestBed } from '@angular/core/testing';
import { disableNetwork, doc, Firestore, setDoc } from '@angular/fire/firestore';
import { firstValueFrom } from 'rxjs';
import { testFirebaseProviders } from 'src/app/testing/test-providers';
import { InviteService } from './invite.service';

describe('InviteService', () => {
  it('returns the id, which is needed to delete the invite', async () => {
    TestBed.configureTestingModule({ providers: testFirebaseProviders() });
    const service = TestBed.inject(InviteService);
    const firestore = TestBed.inject(Firestore);
    await disableNetwork(firestore);

    setDoc(doc(firestore, 'invite/abc'), { listId: 'l' });

    expect(await firstValueFrom(service.get('abc'))).toEqual({ id: 'abc', listId: 'l' });
  });
});
