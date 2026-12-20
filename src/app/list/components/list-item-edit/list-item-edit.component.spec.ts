import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from 'src/app/testing/test-providers';
import { BasicList } from '../../models/basic-list.model';
import { BasicListService } from '../../services/basic-list.service';
import { ListItemEditComponent } from './list-item-edit.component';

describe('ListItemEditComponent', () => {
  let fixture: ComponentFixture<ListItemEditComponent>;
  let reported: BasicList[];

  const items = (...ids: string[]) => ids.map(id => ({ id, name: id }) as BasicList);
  const inputs = () => Array.from<HTMLInputElement>(fixture.nativeElement.querySelectorAll('input'));
  const names = () => inputs().map(input => input.value);

  function set(input: string, value: unknown) {
    fixture.componentRef.setInput(input, value);
    fixture.detectChanges();
  }

  function type(index: number, name: string) {
    inputs()[index].value = name;
    inputs()[index].dispatchEvent(new Event('input'));
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ListItemEditComponent], providers: testProviders() });
    TestBed.inject(BasicListService).filterSortListItems = (value, filter) =>
      (value ?? []).filter(item => item.name.includes(filter ?? ''));
    fixture = TestBed.createComponent(ListItemEditComponent);
    reported = [];
    fixture.componentInstance.editItemActivated.subscribe(changes => reported = changes);
    set('listitems', items('a', 'b', 'c'));
    type(0, 'typed');
  });

  it('keeps unsaved names when an entry is added or deleted', () => {
    set('listitems', items('a', 'c', 'd'));
    expect(names()).toEqual(['typed', 'c', 'd']);
    type(1, 'also typed');
    expect(reported.map(({ id, name }) => [id, name])).toEqual([['a', 'typed'], ['c', 'also typed']]);
  });

  it('keeps unsaved names when the filter changes', () => {
    set('filter', 'b');
    expect(names()).toEqual(['b']);
    set('filter', null);
    expect(names()).toEqual(['typed', 'b', 'c']);
  });

  it('does not report the new name of a deleted entry', () => {
    set('listitems', items('b', 'c'));
    type(0, 'new');
    expect(reported.map(item => item.id)).toEqual(['b']);
  });
});
