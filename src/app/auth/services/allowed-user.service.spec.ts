import { TestBed } from '@angular/core/testing';
import { disableNetwork, doc, Firestore, setDoc } from '@angular/fire/firestore';
import { testFirebaseProviders } from 'src/app/testing/test-providers';
import { AllowedUserService } from './allowed-user.service';

describe('AllowedUserService', () => {
  let service: AllowedUserService;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: testFirebaseProviders() });
    service = TestBed.inject(AllowedUserService);
    await disableNetwork(TestBed.inject(Firestore));
  });

  it('finds a user regardless of upper and lower case', async () => {
    // not awaited, as the promise doesn't resolve while offline
    setDoc(doc(TestBed.inject(Firestore), 'allowed-users/anna@example.com'), { name: 'Anna' });
    expect(await service.isAllowed('Anna@Example.com')).toBeTrue();
  });

  it('rejects an account without email', async () => {
    expect(await service.isAllowed(null)).toBeFalse();
  });
});
