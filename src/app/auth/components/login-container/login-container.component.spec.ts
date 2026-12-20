import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginContainer } from './login-container.component';

import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';

describe('LoginContainer', () => {
  let component: LoginContainer;
  let fixture: ComponentFixture<LoginContainer>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginContainer, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(LoginContainer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only offers the google login', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('button').length).toBe(1);
    expect(element.querySelector('button')?.textContent).toContain('Google Login');
    expect(element.querySelector('input, a')).toBeNull();
  });

  async function login(loggedIn: boolean, queryParams: Record<string, string>) {
    TestBed.inject(AuthService).googleLogin = () => Promise.resolve(loggedIn);
    TestBed.inject(ActivatedRoute).snapshot = { queryParamMap: convertToParamMap(queryParams) } as ActivatedRoute['snapshot'];
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    component.googleLogin();
    await fixture.whenStable();
    return navigate;
  }

  it('returns to the requested page after the login', async () => {
    expect(await login(true, { returnUrl: '/invite/abc' })).toHaveBeenCalledOnceWith('/invite/abc');
  });

  it('goes to the collections if no page was requested', async () => {
    expect(await login(true, {})).toHaveBeenCalledOnceWith('/list');
  });

  it('stays on the page if the login failed', async () => {
    expect(await login(false, { returnUrl: '/invite/abc' })).not.toHaveBeenCalled();
  });
});
