import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemListComponent } from './item-list.component';

import { RouterTestingModule } from '@angular/router/testing';
import { ItemModule } from 'src/app/item/item.module';
import { testProviders } from 'src/app/testing/test-providers';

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
});
