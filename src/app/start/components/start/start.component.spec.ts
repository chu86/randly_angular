import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StartComponent } from './start.component';

import { RouterTestingModule } from '@angular/router/testing';
import { StartModule } from 'src/app/start/start.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('StartComponent', () => {
  let component: StartComponent;
  let fixture: ComponentFixture<StartComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StartModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(StartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
