import {Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ChangeDetectionStrategy} from '@angular/core';
import {ItemListItem} from "../../models/item-list-item.model";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import {Subscription} from "rxjs";
import {ItemListForm} from "../../models/item-list-form.model";
import { CdkDragDrop, moveItemInArray, CdkDropList, CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { ArrayService } from 'src/app/shared/service/array.service';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';

@Component({
    selector: 'app-item-list',
    templateUrl: './item-list.component.html',
    styleUrls: ['./item-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, CdkDropList, CdkDrag, CdkDragHandle, NgxBootstrapIconsModule]
})
export class ItemListComponent implements OnChanges, OnDestroy {

    private formSubscriptions: Subscription[] = [];
    private changes: ItemListItem[] = [];

    @Input()
    get listitems(): ItemListItem[] | null | undefined {
        return this._listitems;
    }

    set listitems(value: ItemListItem[] | null | undefined) {
        this._listitems = value?.sort(({order:a}, {order:b}) => a-b);
        if (this._listitems) {
            const ids = this._listitems.map(item => item.id);
            this.changes = this.changes.filter(change => ids.includes(change.id));
            this.initFormGroup(this._listitems);
        }
    }

    private _listitems: ItemListItem[] | null | undefined;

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
        }, {updateOn: 'blur'});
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
       moveItemInArray(this.listitems, event.previousIndex, event.currentIndex);
       const reordered = this.arrayService.reorderArray(this.listitems) as ItemListItem[];
       // TODO: By reassigning listitems, the formgroup gets rebuilt and changes to items are lost
       this.listitems = reordered;
       // TODO: very cheap and inefficient, we mark every single item as changed, even when they are not.
       this.listitems.forEach(item=> this.onItemChanged(item));
    }
}
