import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { firstValueFrom, Observable } from "rxjs";
import { BasicList } from "../../models/basic-list.model";
import { BasicListService } from "../../services/basic-list.service";
import { ActivatedRoute, Router } from "@angular/router";
import { Location, AsyncPipe } from "@angular/common";
import { InviteService } from "../../services/invite.service";
import { Invite } from "../../models/share.model";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { InviteModalComponent } from "../../../invite/components/invite-modal/invite-modal.component";
import { RandomService } from "../../services/random.service";
import { RandomModalComponent } from "../random-modal/random-modal.component";
import { ModalService } from 'src/app/shared/service/modal.service';
import { ListMainComponent } from '../list-main/list-main.component';
import { InputFilterComponent } from '../../../shared/components/input-filter/input-filter.component';
import { ListItemAddComponent } from '../list-item-add/list-item-add.component';
import { ListItemComponent } from '../list-item/list-item.component';
import { ListItemEditComponent } from '../list-item-edit/list-item-edit.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
    selector: 'app-list-layout',
    templateUrl: './list-layout.component.html',
    styleUrls: ['./list-layout.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ListMainComponent, InputFilterComponent, ListItemAddComponent, ListItemComponent, ListItemEditComponent, LoadingComponent, AsyncPipe]
})
export class ListLayoutComponent implements OnInit {
  public doc$: Observable<BasicList> | undefined;
  public listItems$: Observable<BasicList[]> | undefined;
  public filteredListItems$: Observable<BasicList[]> | undefined;
  public listId: string | null | undefined;
  public isEditing = false;
  public isAdding = false;
  public filter: string | null | undefined;

  /** The recipe that was just added, see ListItemComponent. */
  public addedId: string | undefined;
  @ViewChild(InputFilterComponent) filterInput: InputFilterComponent | undefined;

  modalRef: NgbModalRef | null = null;

  public changes: BasicList | undefined = undefined;
  public itemChanges: BasicList[] = [];

  constructor(
    private listService: BasicListService,
    private inviteService: InviteService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private ngbModal: NgbModal,
    private randomService: RandomService,
    private modalService: ModalService) {
    this.route.paramMap.subscribe(() => {
      this.ngOnInit();
    });
  }

  public ngOnInit(): void {
    this.route.paramMap.subscribe(p => {
      this.listId = p.get('id');
      if (this.listId) {
        this.readDocument();
        this.readListItems();
      }
    });
      }

  private readListItems() {
    if (!this.listId) {
      return;
    }
    this.listItems$ = this.listService.getListItems(this.listId);
  }

  private readDocument() {
    if (!this.listId) {
      return;
    }
    this.doc$ = this.listService.getCollectionDocument(this.listId);
  }

  public onItemSelected(itemId: string) {
    this.router.navigate(['item', this.listId, itemId]);

  }

  onEdit() {
    this.isEditing = true;
    this.addedId = undefined;
    // keep add mode independent; do not auto-enable adding when editing
  }

  onCancel() {
    this.isEditing = false;
    this.itemChanges = [];
    if (this.changes) {
      this.changes = undefined;
      // reset the form to the stored values
      this.readDocument();
    }
  }

  onAddClicked() {
    this.isAdding = !this.isAdding;
  }

  onAddCanceled() {
    this.isAdding = false;
  }

  onNavigateBack() {
    this.location.back();
  }

  onDeleteActivated($event: BasicList) {
    if (this.listId) {
      this.modalService.openConfirmModal('Lösche beschtätige', `${$event.name} wird glöscht.\nBisch ganz sicher?`).then(confirmed => {
        if (confirmed) {
          this.filterInput?.resetValue();
          this.itemChanges = this.itemChanges.filter(item => item.id !== $event.id);
          this.listService.deleteListItem(this.listId!, $event).then(() => console.log('deleted!'));
        }
      })
    }
  }

  onAddNewActivated($event: BasicList) {
    if (this.listId) {
      // the filter could hide the new recipe
      this.filterInput?.resetValue();
      this.listService.addListItem(this.listId, $event).then(id => this.addedId = id);
    }
    this.isAdding = false;
  }

  onConfirmClicked() {
    if (this.changes) {
      this.listService.updateCollection(this.changes).then(() => {
        console.log('main updated!');
        this.changes = undefined;
        this.readDocument();
      });
    }

    if (this.itemChanges && this.itemChanges.length > 0) {
      this.listService.updateCollectionItemBatch(this.listId!, this.itemChanges).then(() => {
        console.log('item updated!');
        this.itemChanges = [];
        this.isEditing = false;
      });
    }
    else {
      this.isEditing = false;
    }
  }

  onValueChanged($event: BasicList) {
    this.changes = $event;
  }

  async onShareClicked() {
    if (!this.listId) {
      return;
    }
    const listId = this.listId;
    // read once: a live subscription would create a new invite as soon as this one is accepted
    const invites = await firstValueFrom(this.inviteService.getByListId(listId));
    if (invites.length > 0) {
      this.showModal(invites[0]);
      return;
    }
    const id = await this.inviteService.add({ listId });
    this.showModal({ id, listId });
  }

  onItemValueChanged($event: BasicList[]) {
    this.itemChanges = $event;
  }

  private showModal(share: Invite) {
    this.modalRef = this.ngbModal.open(InviteModalComponent);
    this.modalRef.componentInstance.inviteUid = share.id;
  }

  async onFullRandomClicked() {
    if (!this.listItems$) {
      return;
    }
    const items = await firstValueFrom(this.listItems$);
    const filteredItems = this.listService.filterSortListItems(items, this.filter);
    if (!filteredItems || filteredItems.length === 0) {
      return;
    }

    const allIds = filteredItems
      .map(item => item.id)
      .filter((id): id is string => !!id);

    if (allIds.length === 0) {
      return;
    }

    let history = this.getRandomHistory();
    // keep history consistent with current items
    history = history.filter(id => allIds.includes(id));

    let remaining = allIds.filter(id => !history.includes(id));

    if (remaining.length === 0) {
      // all items have been shown once; reset cycle
      history = [];
      remaining = allIds.slice();
    }

    const randomId = this.randomService.getArrayRandom(remaining);
    if (!randomId) {
      return;
    }
    const randomItem = filteredItems.find(item => item.id === randomId);

    if (!randomItem) {
      return;
    }

    history.push(randomId);
    this.setRandomHistory(history);

    this.modalRef = this.ngbModal.open(RandomModalComponent, { fullscreen: true });
    this.modalRef.componentInstance.listItem = randomItem;
    this.modalRef.componentInstance.listUid = this.listId;
    this.modalRef.result.then((result) => {
      if (result){
        this.onFullRandomClicked();
      }
    });
  }

  private getRandomHistoryKey(): string | null {
    if (!this.listId) {
      return null;
    }
    return `randomHistory_${this.listId}`;
  }

  private getRandomHistory(): string[] {
    if (typeof window === 'undefined') {
      return [];
    }
    const key = this.getRandomHistoryKey();
    if (!key) {
      return [];
    }
    const raw = window.sessionStorage.getItem(key);
    if (!raw) {
      return [];
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private setRandomHistory(history: string[]): void {
    if (typeof window === 'undefined') {
      return;
    }
    const key = this.getRandomHistoryKey();
    if (!key) {
      return;
    }
    window.sessionStorage.setItem(key, JSON.stringify(history));
  }

  onFilterValueChanged($event: string | null) {
    this.filter = $event;
  }
}
