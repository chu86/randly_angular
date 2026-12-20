import {Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ChangeDetectionStrategy} from '@angular/core';
import {ItemListItem} from "../../models/item-list-item.model";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import {Subscription} from "rxjs";
import {ItemListForm} from "../../models/item-list-form.model";
import { CdkDragDrop, moveItemInArray, CdkDropList, CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { ArrayService } from 'src/app/shared/service/array.service';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
    selector: 'app-item-list',
    templateUrl: './item-list.component.html',
    styleUrls: ['./item-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, CdkDropList, CdkDrag, CdkDragHandle, NgxBootstrapIconsModule, LoadingComponent]
})
export class ItemListComponent implements OnChanges, OnDestroy {

    private formSubscriptions: Subscription[] = [];
    private changes: ItemListItem[] = [];

    @Input()
    public listitems: ItemListItem[] | null | undefined;

    @Input()
    public isEditing = false;

    @Output() deleteActivated = new EventEmitter<ItemListItem>();
    @Output() itemsChanged = new EventEmitter<ItemListItem[]>();

    public form = new FormGroup<ItemListForm>({
        listitems: new FormArray<FormControl<ItemListItem>>([])
    })

    constructor(
        private fb: FormBuilder,
        private arrayService: ArrayService) {
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['isEditing'] && !this.isEditing) {
            this.changes = [];
        }
        if (changes['listitems'] && this.listitems) {
            const ids = this.listitems.map(item => item.id);
            this.changes = this.changes.filter(change => ids.includes(change.id));
            this.showItems(this.withChanges(this.listitems));
        }
    }

    /** Rebuilds the form, so the items must already contain the changes that are not saved yet. */
    private showItems(items: ItemListItem[]) {
        this.listitems = [...items].sort(({order:a}, {order:b}) => a-b);
        this.initFormGroup(this.listitems);
    }

    private withChanges(items: ItemListItem[]): ItemListItem[] {
        return items.map(item => this.changes.find(change => change.id === item.id) ?? item);
    }

    private initFormGroup(items: ItemListItem[]) {
        const formGroups: FormGroup[] = []
        for (const val of items) {
            formGroups.push(this.addListItem(val.name, val.count, val.order, val.id));
        }
        this.listitemControls = new FormArray(formGroups)
    }

    get listitemControls() {
        return this.form.controls["listitems"] as FormArray;
    }

    set listitemControls(value: FormArray) {
        this.form.controls["listitems"] = value;
    }

    addListItem(name: string, count: string, order: number, id: string | undefined): FormGroup {
        const listItemForm = this.fb.group({
            name: new FormControl(name, Validators.required),
            count: new FormControl(count, Validators.required),
            order: new FormControl(order, Validators.required),
            id: new FormControl(id)
        });
        const subscription = listItemForm.valueChanges.subscribe(item => {
          if (item) {
            this.onItemChanged(item as ItemListItem);
          }
        })
        this.formSubscriptions.push(subscription);
        return listItemForm;
    }

    onItemChanged(item: ItemListItem): void {
        const sameItem = this.changes.find(c => c.id === item.id);
        if (sameItem) { 
          const itemIndex = this.changes.indexOf(sameItem);
          this.changes[itemIndex] = item;
        }
        else {
          this.changes.push(item);
        }
        this.itemsChanged.emit(this.changes);
      }

    deleteItem(index: number) {
        if (this.listitems) {
            this.deleteActivated.emit(this.listitems[index])
        }
    }

    ngOnDestroy(): void {
        this.formSubscriptions.forEach(sub => sub.unsubscribe())
    }

    drop(event: CdkDragDrop<string[]>) {
        if (!this.listitems){
            return;
        }
       const items = this.withChanges(this.listitems);
       moveItemInArray(items, event.previousIndex, event.currentIndex);
       this.showItems(this.arrayService.reorderArray(items) as ItemListItem[]);
       // TODO: very cheap and inefficient, we mark every single item as changed, even when they are not.
       this.listitems.forEach(item=> this.onItemChanged(item));
    }
}
