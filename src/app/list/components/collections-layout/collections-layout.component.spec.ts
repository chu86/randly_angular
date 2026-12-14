import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CollectionsLayoutComponent } from './collections-layout.component';

import { RouterTestingModule } from '@angular/router/testing';
import { ListModule } from 'src/app/list/list.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('ListLayoutComponent', () => {
  let component: CollectionsLayoutComponent;
  let fixture: ComponentFixture<CollectionsLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ListModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(CollectionsLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
