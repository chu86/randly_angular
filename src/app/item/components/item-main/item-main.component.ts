import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output, NgZone, ChangeDetectionStrategy } from '@angular/core';
import { BasicList } from "../../../list/models/basic-list.model";
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { Subscription } from "rxjs";
import { Breadcrumb } from 'src/app/shared/model/breadcrumb.model';
import { MetaService } from 'src/app/shared/service/meta.service';
import { WINDOW } from 'src/app/shared/token/window.token';
import { ToastService } from 'src/app/shared/service/toast.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { BasicListService } from 'src/app/list/services/basic-list.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ItemCopyModalComponent } from '../item-copy-modal/item-copy-modal.component';
import { BreadcrumbComponent } from '../../../shared/components/breadcrumb/breadcrumb.component';
import { ButtonEditComponent } from '../../../shared/components/button-edit/button-edit.component';
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';

@Component({
    selector: 'app-item-main',
    templateUrl: './item-main.component.html',
    styleUrls: ['./item-main.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, BreadcrumbComponent, ButtonEditComponent, NgxBootstrapIconsModule]
})
export class ItemMainComponent implements OnInit, OnDestroy {
    public formGroup: FormGroup;
    public tagInput = new FormControl('');
    public breadcrumbs: Breadcrumb[] = [];

    private subscription: Subscription | undefined;

    constructor(
        private fb: FormBuilder,
        private metaDataService: MetaService,
        @Inject(WINDOW) private window: Window,
        private toastService: ToastService,
        private authService: AuthService,
        private listService: BasicListService,
        private modalService: NgbModal,
        private ngZone: NgZone
    ) {
        this.formGroup = this.fb.group({
            id: new FormControl('', { updateOn: "blur" }),
            name: new FormControl('', { updateOn: "blur" }),
            description1: new FormControl('', { updateOn: "blur" })
        });
    }

    @Input()
    set document(value: BasicList | null | undefined) {
        this._document = value;
        this.buildBreadcrumbs();
        this.patchForm();
        this.updateMetaData();
    }

    get document() {
        return this._document;
    }

    get getTags() {
        return this.document?.tags?.join(", ");
    }

    get isUserAuthenticated(): boolean {
        return this.authService.isAuthenticated();
    }

    private _document: BasicList | null | undefined;

    @Input()
    public isEditing = false;
    @Input()
    public isAdding = false;

    @Input()
    public canEdit = true;
    @Input()
    public canAdd = false;

    @Output() editClicked = new EventEmitter<void>();
    @Output() addClicked = new EventEmitter<void>();
    @Output() confirmClicked = new EventEmitter<void>();
    @Output() editCancel = new EventEmitter<void>();
    @Output() navigateBack = new EventEmitter<void>();
    @Output() valueChanged = new EventEmitter<BasicList>();
    @Output() deleteTagClicked = new EventEmitter<{ doc: BasicList, tagIndex: number }>();
    @Output() addTagClicked = new EventEmitter<{ doc: BasicList, tag: string }>();


    ngOnDestroy(): void {
        this.subscription?.unsubscribe();
    }

    ngOnInit(): void {
        this.subscription = this.formGroup.valueChanges.subscribe(value => this.onValueChanged(value));
    }

    private onValueChanged(value: BasicList) {
        if (!this.document) {
            return;
        }
        this.document.name = value.name;
        this.document.description1 = value.description1;
        this.valueChanged.emit(this.document);
    }

    private patchForm() {
        this.formGroup.patchValue({
            id: this.document?.id ?? null,
            name: this.document?.name ?? '',
            description1: this.document?.description1 ?? ''
        }, { emitEvent: false })
    }

    onEdit() {
        this.editClicked.emit();
    }

    onAdd() {
        this.addClicked.emit();
    }

    onConfirm() {
        this.confirmClicked.emit();
    }

    onCancel() {
        this.editCancel.emit();
    }

    onNavigateBack() {
        this.navigateBack.emit();
    }

    onDeleteTag(index: number) {
        if (!this.document) {
            return;
        }
        this.document.tags.splice(index, 1);
        this.valueChanged.emit(this.document);
    }

    onTagEntered() {
        const tagInputValue = this.tagInput.getRawValue()!;
        if (!this.document || !tagInputValue) {
            return;
        }
        if (!this.document.tags) {
            this.document.tags = [];
        }
        this.document.tags.push(this.tagInput.getRawValue()!);
        this.tagInput.reset();

        this.valueChanged.emit(this.document);
    }

    buildBreadcrumbs() {
        const breadcrumbList: Breadcrumb[] = [{
            name: 'Lischte',
            pathParams: ['list']
        }];

        const parent = this.document?.parent;
        if (parent?.id) {
            breadcrumbList.push({ name: parent.name, pathParams: ['list', parent.id] });
        }

        this.breadcrumbs = breadcrumbList;
    }

    updateMetaData() {
        this.metaDataService.updateMetadata({
            title: this._document?.name,
            description: this.document?.description1
        });
    }

    onCopyLink() {
        const url = this.window.location.href;
        this.window.navigator.clipboard.writeText(url).then(() => {
            this.toastService.show('Link kopiert!', 'success', 2000);
        });
    }

    async onCopyToCollection() {
        if (!this.document || !this.document.id || !this.document.parent?.id) {
            return;
        }

        if (!this.isUserAuthenticated) {
            return;
        }

        const sourceListId = this.document.parent.id;
        const sourceItemId = this.document.id;

        try {
            const modalRef = this.modalService.open(ItemCopyModalComponent);
            const targetListId: string | undefined = await modalRef.result;

            if (!targetListId) {
                return;
            }

            await this.listService.copyItemToCollection(sourceListId, sourceItemId, targetListId);
            this.ngZone.run(() => {
                this.toastService.show('Erfolgrich kopiert!', 'success', 2000);
            });
        } catch (error) {
            // modal dismiss or copy error
            if (error) {
                this.toastService.show('Öppis isch schiefgange :(', 'danger', 3000);
            }
        }
    }
}
