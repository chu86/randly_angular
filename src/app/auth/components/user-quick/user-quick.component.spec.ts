import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserQuickComponent } from './user-quick.component';

import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxBootstrapIconsModule, personCircle } from 'ngx-bootstrap-icons';
import { testProviders } from 'src/app/testing/test-providers';

describe('UserQuickComponent', () => {
  let component: UserQuickComponent;
  let fixture: ComponentFixture<UserQuickComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NgbModule, NgxBootstrapIconsModule.pick({ personCircle })],
      declarations: [UserQuickComponent],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(UserQuickComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
