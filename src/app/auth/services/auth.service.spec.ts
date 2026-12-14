import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';

import { Auth, User } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { ToastService } from 'src/app/shared/service/toast.service';
import { AllowedUserService } from './allowed-user.service';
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

  describe('check of allowed users', () => {
    const user = { uid: 'u', email: 'anna@example.com' } as User;
    let isAllowed: jasmine.Spy;
    let signOut: jasmine.Spy;
    let toast: jasmine.Spy;

    beforeEach(() => {
      isAllowed = spyOn(TestBed.inject(AllowedUserService), 'isAllowed');
      signOut = spyOn(TestBed.inject(Auth), 'signOut').and.resolveTo();
      toast = spyOn(TestBed.inject(ToastService), 'show');
    });

    it('accepts a user on the list and only checks once', async () => {
      isAllowed.and.resolveTo(true);
      expect(await service['checkUser'](user)).toBeTrue();
      expect(await service['checkUser'](user)).toBeTrue();
      expect(isAllowed).toHaveBeenCalledOnceWith('anna@example.com');
      expect(signOut).not.toHaveBeenCalled();
    });

    it('logs out a user who is not on the list, and checks again at the next login', async () => {
      isAllowed.and.resolveTo(false);
      expect(await service['checkUser'](user)).toBeFalse();
      expect(signOut).toHaveBeenCalledTimes(1);
      expect(toast).toHaveBeenCalledTimes(1);

      isAllowed.and.resolveTo(true);
      expect(await service['checkUser'](user)).toBeTrue();
    });

    it('explains why a new account was refused, but stays quiet if the popup was closed', () => {
      expect(service['onLoginFailed']({ code: 'auth/popup-closed-by-user' })).toBeFalse();
      expect(toast).not.toHaveBeenCalled();
      expect(service['onLoginFailed']({ code: 'auth/admin-restricted-operation' })).toBeFalse();
      expect(toast).toHaveBeenCalledTimes(1);
    });

    it('does not accept or log out a user if the check fails', async () => {
      spyOn(console, 'error');
      isAllowed.and.rejectWith(new Error('offline'));
      expect(await service['checkUser'](user)).toBeFalse();
      expect(signOut).not.toHaveBeenCalled();
      expect(toast).toHaveBeenCalledTimes(1);
    });
  });
});
