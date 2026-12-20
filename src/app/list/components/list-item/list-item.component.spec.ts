import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListItemComponent } from './list-item.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';

describe('ListItemComponent', () => {
  let component: ListItemComponent;
  let fixture: ComponentFixture<ListItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ListItemComponent, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(ListItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const text = () => fixture.nativeElement.textContent;
  const loading = () => fixture.nativeElement.querySelector('app-loading');

  it('only reports an empty list once the data is loaded', () => {
    fixture.componentRef.setInput('listitems', null);
    fixture.detectChanges();
    expect(loading()).not.toBeNull();
    expect(text()).not.toContain('Hie hets no nüt');

    fixture.componentRef.setInput('listitems', []);
    fixture.detectChanges();
    expect(loading()).toBeNull();
    expect(text()).toContain('Hie hets no nüt');
  });

  it('highlights a new entry and scrolls to it once, even if it appears later than its id', () => {
    const scroll = spyOn(Element.prototype, 'scrollIntoView');
    const [a, b] = ['a', 'b'].map(id => ({ id, name: id }));
    fixture.componentRef.setInput('listitems', [a]);
    fixture.componentRef.setInput('addedId', 'b');
    fixture.detectChanges();
    expect(scroll).not.toHaveBeenCalled();

    fixture.componentRef.setInput('listitems', [a, b]);
    fixture.detectChanges();
    fixture.componentRef.setInput('listitems', [{ ...a }, { ...b }]);
    fixture.detectChanges();
    expect(scroll).toHaveBeenCalledTimes(1);
    const added = fixture.nativeElement.querySelectorAll('.added');
    expect(added.length).toBe(1);
    expect(added[0].textContent.trim()).toBe('b');
  });
});
