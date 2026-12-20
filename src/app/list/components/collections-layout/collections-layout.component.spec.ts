import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CollectionsLayoutComponent } from './collections-layout.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';
import { BasicList } from '../../models/basic-list.model';
import { ModalService } from 'src/app/shared/service/modal.service';

describe('ListLayoutComponent', () => {
  let component: CollectionsLayoutComponent;
  let fixture: ComponentFixture<CollectionsLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CollectionsLayoutComponent, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(CollectionsLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('names the entry to delete, and only clears the filter once confirmed', async () => {
    const remove = component['listService'].deleteCollection = jasmine.createSpy().and.resolveTo();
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
    expect(remove).toHaveBeenCalledOnceWith(item);
    expect(component.filter).toBeNull();
  });

  it('clears the filter and highlights the new entry after adding', async () => {
    component['listService'].addCollection = jasmine.createSpy().and.resolveTo('new');
    component.filterInput?.filterInput.setValue('abc');
    expect(component.filter).toBe('abc');
    component.onAddNewActivated({ name: 'Neu' } as BasicList);
    await fixture.whenStable();
    expect(component.filter).toBeNull();
    expect(component.addedId).toBe('new');
  });
});
