import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ButtonEditComponent } from './button-edit.component';

import { RouterTestingModule } from '@angular/router/testing';
import { SharedModule } from 'src/app/shared/shared.module';
import { testProviders } from 'src/app/testing/test-providers';

describe('ButtonEditComponent', () => {
  let component: ButtonEditComponent;
  let fixture: ComponentFixture<ButtonEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ButtonEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reports a cancelled edit', () => {
    const cancelled = jasmine.createSpy();
    component.cancelClicked.subscribe(cancelled);
    fixture.componentRef.setInput('isEditing', true);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.btn-secondary').click();
    expect(cancelled).toHaveBeenCalledTimes(1);
  });
});
