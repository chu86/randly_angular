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

  it('names the entry to delete, and only clears the filter once confirmed', async () => {
    component.listId = 'l';
    component.doc$ = of({ id: 'l', name: 'Lischte' } as BasicList);
    fixture.detectChanges();
    const remove = component['listService'].deleteListItem = jasmine.createSpy().and.resolveTo();
    const confirm = spyOn(TestBed.inject(ModalService), 'openConfirmModal').and.resolveTo(false);
    component.filterInput?.filterInput.setValue('rös');
    const item = { id: 'a', name: 'Rösti' } as BasicList;

    component.onDeleteActivated(item);
    await fixture.whenStable();
    expect(confirm.calls.mostRecent().args[1]).toBe('Rösti wird glöscht.\nBisch ganz sicher?');
    expect(remove).not.toHaveBeenCalled();
    expect(component.filter).toBe('rös');

    confirm.and.resolveTo(true);
    component.onDeleteActivated(item);
    await fixture.whenStable();
    expect(remove).toHaveBeenCalledOnceWith('l', item);
    expect(component.filter).toBeNull();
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

  it('keeps the buttons and the filter visible when scrolling in edit mode', () => {
    const items = Array.from({ length: 100 }, (_, i) => ({ id: `${i}`, name: `${i}` }) as BasicList);
    component.listId = 'l';
    component.doc$ = of({ id: 'l', name: 'Lischte' } as BasicList);
    component.listItems$ = of(items);
    component.onEdit();
    fixture.detectChanges();
    const top = (selector: string) => fixture.nativeElement.querySelector(selector).getBoundingClientRect().top;

    window.scrollTo(0, 1500);
    expect(window.scrollY).toBe(1500);
    expect(top('app-button-edit')).toBeCloseTo(50, 0);
    expect(top('app-input-filter')).toBeCloseTo(88, 0);
    window.scrollTo(0, 0);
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
