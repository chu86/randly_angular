import {AfterViewChecked, Component, ElementRef, EventEmitter, inject, Input, OnDestroy, Output, ChangeDetectionStrategy} from '@angular/core';
import {Subscription} from "rxjs";
import {FormArray, FormControl, FormGroup} from "@angular/forms";
import {ListItemForm} from "../../models/list-item-form.model";
import { BasicList } from '../../models/basic-list.model';
import { BasicListService } from '../../services/basic-list.service';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
    selector: 'app-list-item',
    templateUrl: './list-item.component.html',
    styleUrls: ['./list-item.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [LoadingComponent]
})
export class ListItemComponent implements AfterViewChecked, OnDestroy {

  /** The id of an entry that was just added. It is highlighted and scrolled into view. */
  @Input() addedId: string | undefined;

  private scrolledToId: string | undefined;
  private host: ElementRef<HTMLElement> = inject(ElementRef);

  @Output() itemSelected = new EventEmitter<string>();

  @Input()
  get filter(): string | null | undefined {
    return this._filter;
  }

  set filter(value: string | null | undefined) {
    this._filter = value;
    this.filteredListItems = this.listService.filterSortListItems(this.listitems, this.filter);
  }

  private _filter: string | null | undefined;

  @Input()
  get listitems(): BasicList[] | null | undefined {
    return this._listitems;
  }

  set listitems(value: BasicList[] | null | undefined) {
    this._listitems = value;
    this.filteredListItems = this.listService.filterSortListItems(value, this.filter);
  }

  private _listitems: BasicList[] | null | undefined;
  public filteredListItems: BasicList[] = [];

  private formSubscriptions: Subscription[] = [];
  public form = new FormGroup<ListItemForm>({
    listitems: new FormArray<FormControl<BasicList>>([])
  })

  constructor(
    private listService: BasicListService) {
  }


  get listitemControls() {
    return this.form.controls["listitems"] as FormArray;
  }

  set listitemControls(value: FormArray) {
    this.form.controls["listitems"] = value;
  }

  public onItemSelected(id: string | undefined) {
    if (id) {
      this.itemSelected.emit(id);
    }
  }

  ngAfterViewChecked(): void {
    if (!this.addedId || this.addedId === this.scrolledToId) {
      return;
    }
    // the entry may appear later than its id is known
    const added = this.host.nativeElement.querySelector('.added');
    if (added) {
      this.scrolledToId = this.addedId;
      added.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  ngOnDestroy(): void {
    this.formSubscriptions.forEach(sub => sub.unsubscribe())
  }
}
