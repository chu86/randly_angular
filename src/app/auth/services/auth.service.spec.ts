import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';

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
});
