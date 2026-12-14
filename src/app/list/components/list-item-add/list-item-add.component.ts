import { AfterViewInit, Component, ElementRef, EventEmitter, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { BasicList } from '../../models/basic-list.model';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';

@Component({
    selector: 'app-list-item-add',
    templateUrl: './list-item-add.component.html',
    styleUrls: ['./list-item-add.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, NgxBootstrapIconsModule]
})
export class ListItemAddComponent implements AfterViewInit {


  @ViewChild('nameInput') nameInput: ElementRef | undefined;

  public name = new FormControl('');

  @Output()
  public confirm: EventEmitter<BasicList> = new EventEmitter<BasicList>();

  @Output()
  public cancelClicked: EventEmitter<void> = new EventEmitter<void>();

  public onCancel(): void {
    this.cancelClicked.emit();
    this.name.reset();
  }

  public onConfirm(): void {
    const newItem: BasicList = {
      name: this.name.getRawValue()!,
      description1: '',
      created: new Date(),
      tags: []
    }
    this.name.reset();
    this.confirm.emit(newItem);
  }

  public ngAfterViewInit(): void {
    this.nameInput?.nativeElement.focus();
  }

}
