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
});
