import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemLayoutComponent } from './item-layout.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';

import { of } from 'rxjs';
import { ModalService } from 'src/app/shared/service/modal.service';
import { BasicList } from 'src/app/list/models/basic-list.model';
import { ItemListItem } from '../../models/item-list-item.model';

describe('ItemLayoutComponent', () => {
  let component: ItemLayoutComponent;
  let fixture: ComponentFixture<ItemLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ItemLayoutComponent, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ItemLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('drops the pending change of a deleted ingredient', async () => {
    const [a, b] = [{ id: 'a' } as ItemListItem, { id: 'b' } as ItemListItem];
    component.listId = 'l';
    component.docId = 'd';
    component.onEditItemActivated([a, b]);
    spyOn(TestBed.inject(ModalService), 'openConfirmModal').and.resolveTo(true);
    component['listService'].deleteItem = jasmine.createSpy().and.resolveTo();
    component.onDeleteActivated(a);
    await Promise.resolve();
    expect(component['listService'].deleteItem).toHaveBeenCalledWith('l', 'd', a);
    expect(component.itemChanges).toEqual([b]);
  });

  it('keeps the buttons visible when scrolling in edit mode', () => {
    component['authService'].isAuthenticated = () => true;
    component.doc$ = of({ id: 'd', name: 'Rezäpt' } as BasicList);
    component.listitems$ = of(Array.from({ length: 100 }, (_, i): ItemListItem =>
      ({ id: `${i}`, name: `${i}`, count: '1', order: i })));
    component.onEdit();
    fixture.detectChanges();

    window.scrollTo(0, 1500);
    expect(window.scrollY).toBe(1500);
    expect(fixture.nativeElement.querySelector('app-button-edit').getBoundingClientRect().top).toBeCloseTo(50, 0);
    window.scrollTo(0, 0);
  });

  it('drops pending changes on cancel', () => {
    component.onValueChanged({ id: 'd', name: 'Neu' } as BasicList);
    component.onEditItemActivated([{ id: 'a' } as ItemListItem]);
    component.onEditCancel();
    expect(component.docChanges).toBeUndefined();
    expect(component.itemChanges).toEqual([]);
  });
});
