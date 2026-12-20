import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemListComponent } from './item-list.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';

import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { ItemListItem } from '../../models/item-list-item.model';

describe('ItemListComponent', () => {
  let component: ItemListComponent;
  let fixture: ComponentFixture<ItemListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ItemListComponent, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('with a typed but unsaved change', () => {
    let reported: ItemListItem[];
    const items = () => ['a', 'b', 'c'].map((id, i): ItemListItem => ({ id, name: id, count: '1', order: i + 1 }));
    const names = () => Array.from<HTMLInputElement>(
      fixture.nativeElement.querySelectorAll('input[formControlName=name]')).map(input => input.value);

    beforeEach(() => {
      reported = [];
      component.itemsChanged.subscribe(changes => reported = changes);
      fixture.componentRef.setInput('isEditing', true);
      fixture.componentRef.setInput('listitems', items());
      fixture.detectChanges();
      // no blur event, as dragging on a touch screen doesn't leave the input
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input[formControlName=name]');
      input.value = 'typed';
      input.dispatchEvent(new Event('input'));
    });

    it('keeps it when sorting', () => {
      component.drop({ previousIndex: 0, currentIndex: 2 } as CdkDragDrop<string[]>);
      fixture.detectChanges();
      expect(names()).toEqual(['b', 'c', 'typed']);
      const saved = [...reported].sort((x, y) => x.order - y.order);
      expect(saved.map(item => item.name)).toEqual(['b', 'c', 'typed']);
      expect(saved.map(item => item.id)).toEqual(['b', 'c', 'a']);
    });

    it('keeps it and the new order when an ingredient is added', () => {
      component.drop({ previousIndex: 0, currentIndex: 2 } as CdkDragDrop<string[]>);
      fixture.componentRef.setInput('listitems', [...items(), { id: 'd', name: 'd', count: '1', order: 4 }]);
      fixture.detectChanges();
      expect(names()).toEqual(['b', 'c', 'typed', 'd']);
    });

    it('drops it on cancel', () => {
      fixture.componentRef.setInput('listitems', items());
      fixture.componentRef.setInput('isEditing', false);
      fixture.detectChanges();
      expect(component.listitems?.map(item => item.name)).toEqual(['a', 'b', 'c']);
    });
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
