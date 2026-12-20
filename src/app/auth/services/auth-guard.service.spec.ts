import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { authenticationGuard } from './auth-guard.service';
import { AuthService } from './auth.service';

@Component({ template: '' })
class EmptyComponent { }

describe('authenticationGuard', () => {
  async function open(url: string, user: unknown): Promise<string> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: EmptyComponent },
          { path: 'invite/:id', component: EmptyComponent, canActivate: [authenticationGuard()] },
        ]),
        { provide: AuthService, useValue: { authState$: of(user) } },
      ]
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return TestBed.inject(Router).url;
  }

  it('lets logged-in users open the page', async () => {
    expect(await open('/invite/abc', { uid: 'u' })).toBe('/invite/abc');
  });

  it('sends visitors to the home page and remembers the requested page', async () => {
    const url = await open('/invite/abc', null);
    const tree = TestBed.inject(Router).parseUrl(url);
    expect(url.split('?')[0]).toBe('/');
    expect(tree.queryParams).toEqual({ returnUrl: '/invite/abc' });
  });
});
