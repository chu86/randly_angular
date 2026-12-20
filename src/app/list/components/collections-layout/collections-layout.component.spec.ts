import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CollectionsLayoutComponent } from './collections-layout.component';

import { RouterTestingModule } from '@angular/router/testing';
import { testProviders } from 'src/app/testing/test-providers';
import { BasicList } from '../../models/basic-list.model';

describe('ListLayoutComponent', () => {
  let component: CollectionsLayoutComponent;
  let fixture: ComponentFixture<CollectionsLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CollectionsLayoutComponent, RouterTestingModule],
      providers: testProviders()
    });
    fixture = TestBed.createComponent(CollectionsLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('clears the filter and highlights the new entry after adding', async () => {
    component['listService'].addCollection = jasmine.createSpy().and.resolveTo('new');
    component.filterInput?.filterInput.setValue('abc');
    expect(component.filter).toBe('abc');
    component.onAddNewActivated({ name: 'Neu' } as BasicList);
    await fixture.whenStable();
    expect(component.filter).toBeNull();
    expect(component.addedId).toBe('new');
  });
});
