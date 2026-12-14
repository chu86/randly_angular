import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListMainComponent } from './list-main.component';

import { RouterTestingModule } from '@angular/router/testing';
import { ListModule } from 'src/app/list/list.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('ListMainComponent', () => {
  let component: ListMainComponent;
  let fixture: ComponentFixture<ListMainComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ListModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ListMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
