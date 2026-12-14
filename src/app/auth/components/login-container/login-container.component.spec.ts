import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginContainer } from './login-container.component';

import { RouterTestingModule } from '@angular/router/testing';
import { AuthenticationModule } from 'src/app/auth/authentication.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('LoginContainer', () => {
  let component: LoginContainer;
  let fixture: ComponentFixture<LoginContainer>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AuthenticationModule, RouterTestingModule],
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
});
