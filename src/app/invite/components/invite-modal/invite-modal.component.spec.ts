import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviteModalComponent } from './invite-modal.component';

import { RouterTestingModule } from '@angular/router/testing';
import { InviteModule } from 'src/app/invite/invite.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('InviteModalComponent', () => {
  let component: InviteModalComponent;
  let fixture: ComponentFixture<InviteModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [InviteModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(InviteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
