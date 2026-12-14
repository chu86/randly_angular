import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemMainComponent } from './item-main.component';

import { RouterTestingModule } from '@angular/router/testing';
import { ItemModule } from 'src/app/item/item.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('ItemMainComponent', () => {
  let component: ItemMainComponent;
  let fixture: ComponentFixture<ItemMainComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ItemModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ItemMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only links to the collection once it is known', () => {
    const doc = { id: 'i', name: 'Item', description1: '', created: new Date(), tags: [] };
    component.document = doc;
    expect(component.breadcrumbs).toEqual([{ name: 'Lischte', pathParams: ['list'] }]);

    component.document = { ...doc, parent: { ...doc, id: 'l', name: 'Sammlig' } };
    expect(component.breadcrumbs[1]).toEqual({ name: 'Sammlig', pathParams: ['list', 'l'] });
  });
});
