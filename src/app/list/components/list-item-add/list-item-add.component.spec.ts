import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ListModule } from 'src/app/list/list.module';
import { testProviders } from 'src/app/testing/test-providers';
import { ListItemAddComponent } from './list-item-add.component';

describe('ListItemAddComponent', () => {
  let component: ListItemAddComponent;
  let fixture: ComponentFixture<ListItemAddComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ListModule, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ListItemAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('focuses the name field when it opens', () => {
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('input'));
  });

  it('reports when adding is cancelled', () => {
    const cancelled = jasmine.createSpy();
    component.cancelClicked.subscribe(cancelled);
    fixture.nativeElement.querySelector('.btn-secondary').click();
    expect(cancelled).toHaveBeenCalledTimes(1);
  });
});
