import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';

@Component({
    selector: 'app-button-edit',
    templateUrl: './button-edit.component.html',
    styleUrls: ['./button-edit.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgxBootstrapIconsModule]
})
export class ButtonEditComponent {

  @Input()
  public canEdit = false;
  @Input()
  public canAdd = false;
  @Input()
  public isEditing = false;

  @Output()
  public editClicked: EventEmitter<void> = new EventEmitter();
  @Output()
  public addClicked: EventEmitter<void> = new EventEmitter();
  @Output()
  public cancelClicked: EventEmitter<void> = new EventEmitter();
  @Output()
  public confirm: EventEmitter<void> = new EventEmitter();

  public onEditClicked(): void {
    this.editClicked.emit();
  }

  public onAddClicked(): void {
    this.addClicked.emit();
  }

  public onEditCancel(): void {
    this.cancelClicked.emit();
  }

  public onConfirm(): void {
    this.confirm.emit();
  }
}
