import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Observable, switchMap } from "rxjs";
import { BasicList } from "../../models/basic-list.model";
import { Router } from "@angular/router";
import { BasicListService } from "../../services/basic-list.service";
import { UserListService } from "../../services/user-list.service";
import { ModalService } from 'src/app/shared/service/modal.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { MetaService } from 'src/app/shared/service/meta.service';
import { BreadcrumbComponent } from '../../../shared/components/breadcrumb/breadcrumb.component';
import { ButtonEditComponent } from '../../../shared/components/button-edit/button-edit.component';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';
import { InputFilterComponent } from '../../../shared/components/input-filter/input-filter.component';
import { ListItemAddComponent } from '../list-item-add/list-item-add.component';
import { ListItemComponent } from '../list-item/list-item.component';
import { ListItemEditComponent } from '../list-item-edit/list-item-edit.component';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'app-collections-layout',
    templateUrl: './collections-layout.component.html',
    styleUrls: ['./collections-layout.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BreadcrumbComponent, ButtonEditComponent, NgxBootstrapIconsModule, InputFilterComponent, ListItemAddComponent, ListItemComponent, ListItemEditComponent, AsyncPipe]
})
export class CollectionsLayoutComponent implements OnInit {

  public list$: Observable<BasicList[]> | undefined;
  public isEditing = false;
  public isAdding = false;
  public filter: string | null | undefined;

  /** The collection that was just added, see ListItemComponent. */
  public addedId: string | undefined;
  @ViewChild(InputFilterComponent) filterInput: InputFilterComponent | undefined;

  public changes: BasicList[] = [];
  public adds: BasicList | undefined = undefined;

  constructor(
    public authService: AuthService,
    private router: Router,
    private userlistService: UserListService,
    private listService: BasicListService,
    private modalService: ModalService,
    private metaDataService: MetaService) {
  }

  public ngOnInit(): void {
    this.readData();
    this.updateMetaData();
  }

  onListSelected($event: string) {
    this.router.navigate(['list', $event]);
  }

  onEdit() {
    this.isEditing = true;
    this.addedId = undefined;
  }

  onAddClicked() {
    this.isAdding = !this.isAdding;
  }

  onConfirmClicked() {
    if (this.changes && this.changes.length > 0) {
      this.listService.updateCollectionBatch(this.changes).then(() => {
        console.log('updated!');
        this.changes = [];
        this.isEditing = false;
      });
    }
    else {
      this.isEditing = false;
    }
  }

  onCancel() {
    this.isEditing = false;
    this.changes = [];
  }

  onAddCanceled() {
    this.isAdding = false;
  }

  onAddNewActivated($event: BasicList) {
    // the filter could hide the new collection
    this.filterInput?.resetValue();
    this.listService.addCollection($event).then(id => this.addedId = id);
    this.isAdding = false;
  }

  onDeleteActivated($event: BasicList) {
    this.modalService.openConfirmModal('Lösche beschtätige', `${$event.name} wird glöscht.\nBisch ganz sicher?`).then(confirmed => {
      if (confirmed) {
        this.filterInput?.resetValue();
        this.changes = this.changes.filter(list => list.id !== $event.id);
        this.listService.deleteCollection($event);
      }
    })
  }

  onValueChanged($event: BasicList[]) {
    this.changes = $event;
  }

  readData(): void {
    this.list$ = this.userlistService.getUserListIds().pipe(switchMap(userListIds => {
      return this.listService.getUserCollections(userListIds);
    }))

  }

  onFilterValueChanged($event: string | null) {
    this.filter = $event;
  }

  updateMetaData() {
    this.metaDataService.updateMetadata({
        title: "Home"
    });
  }
}
