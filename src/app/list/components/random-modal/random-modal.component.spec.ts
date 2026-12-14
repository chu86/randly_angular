import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RandomModalComponent } from './random-modal.component';

import { RouterTestingModule } from '@angular/router/testing';
import { ListModule } from 'src/app/list/list.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('RandomModalComponent', () => {
  let component: RandomModalComponent;
  let fixture: ComponentFixture<RandomModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ListModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(RandomModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
