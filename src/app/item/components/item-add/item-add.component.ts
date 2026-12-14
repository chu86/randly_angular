import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ItemListItem } from '../../models/item-list-item.model';
import { BasicListService } from 'src/app/list/services/basic-list.service';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';

@Component({
    selector: 'app-item-add',
    templateUrl: './item-add.component.html',
    styleUrls: ['./item-add.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, NgxBootstrapIconsModule]
})
export class ItemAddComponent {

  @ViewChild('nameInput') nameInput: ElementRef | undefined;

  public name = new FormControl('');
  public count = new FormControl('');

  @Input()
  public listitems: ItemListItem[] | null = [];

  @Output()
  public confirm: EventEmitter<ItemListItem> = new EventEmitter<ItemListItem>();

  constructor(public listService: BasicListService) {
  }

  public onConfirm(): void {
    const nameValue = this.name.getRawValue();
    if (!nameValue){
      return;
    }
    const newItem: ItemListItem = {
      name: this.name.getRawValue()!,
      order: this.listService.getMaxOrder(this.listitems) + 1,
      count: this.count.getRawValue()!
    }

    this.confirm.emit(newItem);
    this.name.reset();
    this.count.reset();
    this.nameInput?.nativeElement.focus();
  }
}
