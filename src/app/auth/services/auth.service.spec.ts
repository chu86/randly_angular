import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';

import { Auth } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { testFirebaseProviders } from 'src/app/testing/test-providers';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testFirebaseProviders() });
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('goes to the home page before logging out', async () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    const signOut = spyOn(TestBed.inject(Auth), 'signOut').and.resolveTo();
    await service.logout();
    expect(navigate).toHaveBeenCalledOnceWith('/');
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledBefore(signOut);
  });
});
