import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviteLayoutComponent } from './invite-layout.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';

import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { NEVER, Observable, of } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { InviteService } from 'src/app/list/services/invite.service';
import { UserListService } from 'src/app/list/services/user-list.service';

describe('InviteLayoutComponent', () => {
  let component: InviteLayoutComponent;
  let fixture: ComponentFixture<InviteLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [InviteLayoutComponent, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(InviteLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  function open(invite: { id: string, listId: string } | undefined, invite$: Observable<typeof invite> = of(invite)) {
    TestBed.inject(InviteService).get = () => invite$;
    Object.defineProperty(TestBed.inject(ActivatedRoute), 'paramMap', { value: of(convertToParamMap({ id: 'abc' })) });
    fixture = TestBed.createComponent(InviteLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('reports an invite that does not exist anymore', () => {
    open(undefined);
    expect(fixture.nativeElement.textContent).toContain('no longer valid');
    expect(fixture.nativeElement.textContent).not.toContain('Would you like to accept');
  });

  it('shows neither an error nor the question while loading', () => {
    open(undefined, NEVER);
    expect(fixture.nativeElement.querySelector('app-loading')).not.toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('no longer valid');
    expect(fixture.nativeElement.textContent).not.toContain('Would you like to accept');
  });

  it('joins the list and deletes the invite on accept', async () => {
    const invite = { id: 'abc', listId: 'l' };
    open(invite);
    expect(fixture.nativeElement.textContent).toContain('Would you like to accept');
    expect(fixture.nativeElement.textContent).not.toContain('no longer valid');

    (TestBed.inject(AuthService) as { user: unknown }).user = { uid: 'u' };
    const add = TestBed.inject(UserListService).add = jasmine.createSpy().and.resolveTo();
    const remove = TestBed.inject(InviteService).delete = jasmine.createSpy().and.resolveTo();
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    await component.onAccept();

    expect(add).toHaveBeenCalledOnceWith(jasmine.objectContaining({ listUid: 'l', userUid: 'u' }));
    expect(remove).toHaveBeenCalledOnceWith(invite);
    expect(navigate).toHaveBeenCalledOnceWith(['list']);
  });
});
