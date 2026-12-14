import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemLayoutComponent } from './item-layout.component';

import { RouterTestingModule } from '@angular/router/testing';
import { ItemModule } from 'src/app/item/item.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('ItemLayoutComponent', () => {
  let component: ItemLayoutComponent;
  let fixture: ComponentFixture<ItemLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ItemModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ItemLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
