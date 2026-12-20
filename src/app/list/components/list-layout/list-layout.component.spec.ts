import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListLayoutComponent } from './list-layout.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';

import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { of, Subject } from 'rxjs';
import { ModalService } from 'src/app/shared/service/modal.service';
import { BasicList } from '../../models/basic-list.model';
import { Invite } from '../../models/share.model';
import { InviteService } from '../../services/invite.service';

describe('ListComponent', () => {
  let component: ListLayoutComponent;
  let fixture: ComponentFixture<ListLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ListLayoutComponent, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ListLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('clears the filter and highlights the new entry after adding', async () => {
    component.listId = 'l';
    component.doc$ = of({ id: 'l', name: 'Lischte' } as BasicList);
    fixture.detectChanges();
    component['listService'].addListItem = jasmine.createSpy().and.resolveTo('new');
    component.filterInput?.filterInput.setValue('abc');
    expect(component.filter).toBe('abc');
    component.onAddNewActivated({ name: 'Neu' } as BasicList);
    await fixture.whenStable();
    expect(component.filter).toBeNull();
    expect(component.addedId).toBe('new');
  });

  it('drops pending changes on cancel', () => {
    component.onValueChanged({ id: 'l', name: 'Neu' } as BasicList);
    component.onItemValueChanged([{ id: 'i', name: 'Neu' } as BasicList]);
    component.onCancel();
    expect(component.changes).toBeUndefined();
    expect(component.itemChanges).toEqual([]);
  });

  it('drops the pending change of a deleted item', async () => {
    const [a, b] = [{ id: 'a' } as BasicList, { id: 'b' } as BasicList];
    component.listId = 'l';
    component.onItemValueChanged([a, b]);
    spyOn(TestBed.inject(ModalService), 'openConfirmModal').and.resolveTo(true);
    const service = component['listService'];
    service.deleteListItem = jasmine.createSpy().and.resolveTo();
    component.onDeleteActivated(a);
    await Promise.resolve();
    expect(service.deleteListItem).toHaveBeenCalledWith('l', a);
    expect(component.itemChanges).toEqual([b]);
  });

  it('creates only one invite, even when it is accepted while the list is open', async () => {
    const invites$ = new Subject<Invite[]>();
    const service = TestBed.inject(InviteService);
    service.getByListId = () => invites$;
    service.add = jasmine.createSpy().and.resolveTo('abc');
    const open = spyOn(TestBed.inject(NgbModal), 'open').and.returnValue({ componentInstance: {} } as never);
    component.listId = 'l';

    const shared = component.onShareClicked();
    invites$.next([]);
    await shared;
    invites$.next([{ id: 'abc', listId: 'l' }]);
    invites$.next([]);

    expect(service.add).toHaveBeenCalledOnceWith({ listId: 'l' });
    expect(open).toHaveBeenCalledTimes(1);
  });
});
