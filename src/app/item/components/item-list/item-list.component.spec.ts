import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemListComponent } from './item-list.component';

import { RouterTestingModule } from '@angular/router/testing';
import { ItemModule } from 'src/app/item/item.module';
import { testProviders } from 'src/app/testing/test-providers';

import { ItemListItem } from '../../models/item-list-item.model';

describe('ItemListComponent', () => {
  let component: ItemListComponent;
  let fixture: ComponentFixture<ItemListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ItemModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not report changes of deleted or already saved ingredients', () => {
    const [a, b, c] = ['a', 'b', 'c'].map((id, order): ItemListItem => ({ id, name: id, count: '1', order }));
    let reported: ItemListItem[] = [];
    component.itemsChanged.subscribe(items => reported = items);

    fixture.componentRef.setInput('isEditing', true);
    fixture.componentRef.setInput('listitems', [a, b, c]);
    fixture.detectChanges();
    component.onItemChanged(a);
    fixture.componentRef.setInput('listitems', [b, c]);
    fixture.detectChanges();
    component.onItemChanged(b);
    expect(reported).toEqual([b]);

    fixture.componentRef.setInput('isEditing', false);
    fixture.detectChanges();
    component.onItemChanged(c);
    expect(reported).toEqual([c]);
  });
});
