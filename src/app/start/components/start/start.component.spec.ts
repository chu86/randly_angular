import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StartComponent } from './start.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';
import { AuthService } from 'src/app/auth/services/auth.service';

describe('StartComponent', () => {
  let component: StartComponent;
  let fixture: ComponentFixture<StartComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StartComponent, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(StartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  function logIn(displayName: string | null) {
    const auth = TestBed.inject(AuthService);
    auth.user = { uid: 'u', displayName } as AuthService['user'];
    auth.isAuthenticated = () => true;
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('greets with the first name and offers one way on, without a logout button', () => {
    const page = logIn('Anna Muster');
    expect(page.querySelector('h1')?.textContent?.trim()).toBe('Salü Anna');
    expect(page.querySelector('a.start-button')?.getAttribute('href')).toBe('/list');
    expect(page.querySelector('button')).toBeNull();
  });

  it('still greets an account without a name', () => {
    expect(logIn(null).querySelector('h1')?.textContent?.trim()).toBe('Salü');
  });
});
