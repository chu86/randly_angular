import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, QueryList, SimpleChanges, ViewChildren, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from "rxjs";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import { ListItemForm } from "../../models/list-item-form.model";
import { BasicList } from '../../models/basic-list.model';
import { BasicListService } from '../../services/basic-list.service';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';

@Component({
    selector: 'app-list-item-edit',
    templateUrl: './list-item-edit.component.html',
    styleUrls: ['./list-item-edit.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, NgxBootstrapIconsModule]
})
export class ListItemEditComponent implements OnChanges, OnDestroy {

  @Output() addNewActivated = new EventEmitter<BasicList>();
  @Output() deleteActivated = new EventEmitter<BasicList>();
  @Output() editItemActivated = new EventEmitter<BasicList[]>();

  @Input()
  public filter: string | null | undefined;

  @Input()
  public listitems: BasicList[] | null | undefined;

  public filteredListItems: BasicList[] = [];

  @ViewChildren('input') test: QueryList<Element> | undefined

  private formSubscriptions: Subscription[] = [];
  public form = new FormGroup<ListItemForm>({
    listitems: new FormArray<FormControl<BasicList>>([])
  })

  private changes: BasicList[] = [];

  constructor(
    private fb: FormBuilder,
    private listService: BasicListService) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['listitems'] && this.listitems) {
      const ids = this.listitems.map(item => item.id);
      this.changes = this.changes.filter(change => ids.includes(change.id));
    }
    if (changes['listitems'] || changes['filter']) {
      this.filteredListItems = this.listService.filterSortListItems(this.withChanges(this.listitems), this.filter);
      this.initFormGroup(this.filteredListItems);
    }
  }

  /** The form is rebuilt from the items, so they must contain the names that are not saved yet. */
  private withChanges(items: BasicList[] | null | undefined): BasicList[] {
    return (items ?? []).map(item => {
      const change = this.changes.find(c => c.id === item.id);
      return change ? { ...item, name: change.name } : item;
    });
  }

  private initFormGroup(items: BasicList[]) {
    const formGroups: FormGroup[] = [];
    for (const val of items) {
      formGroups.push(this.addListItem(val.name, val.id));
    }
    this.listitemControls = new FormArray(formGroups);
  }

  addListItem(name: string, id: string | undefined): FormGroup {
    const listItemForm = this.fb.group({
      name: new FormControl(name, Validators.required),
      id: new FormControl(id)
    });
    const subscription = listItemForm.valueChanges.subscribe(item => {
      if (item) {
        this.onItemChanged(item as BasicList);
      }
    })
    this.formSubscriptions.push(subscription);
    return listItemForm;
  }

  onItemChanged(item: BasicList): void {
    const sameItem = this.changes.find(c => c.id === item.id);
    if (sameItem) { 
      const itemIndex = this.changes.indexOf(sameItem);
      this.changes[itemIndex] = item;
    }
    else {
      this.changes.push(item);
    }
    this.editItemActivated.emit(this.changes);

  }

  get listitemControls() {
    return this.form.controls["listitems"] as FormArray;
  }

  set listitemControls(value: FormArray) {
    this.form.controls["listitems"] = value;
  }

  deleteItem(index: number) {
    if (this.filteredListItems) {
      this.deleteActivated.emit(this.filteredListItems[index])
    }
  }

  ngOnDestroy(): void {
    this.formSubscriptions.forEach(sub => sub.unsubscribe())
  }
}
