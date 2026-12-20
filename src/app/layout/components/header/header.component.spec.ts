import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeaderComponent } from './header.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';
import { Router } from '@angular/router';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HeaderComponent, RouterTestingModule.withRoutes([{ path: '', children: [] }, { path: 'list', children: [] }])],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('has no shadow on the start page only, also with a page to return to', async () => {
    const flat = async (url: string) => {
      await TestBed.inject(Router).navigateByUrl(url);
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('.nav-container').classList.contains('flat');
    };
    expect(await flat('/')).toBeTrue();
    expect(await flat('/list')).toBeFalse();
    expect(await flat('/?returnUrl=%2Flist')).toBeTrue();
  });
});
