import {Component, EventEmitter, OnDestroy, OnInit, Output, ChangeDetectionStrategy} from '@angular/core';
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import {Subscription} from "rxjs";
import { NgxBootstrapIconsModule } from 'ngx-bootstrap-icons';

@Component({
    selector: 'app-input-filter',
    templateUrl: './input-filter.component.html',
    styleUrls: ['./input-filter.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgxBootstrapIconsModule, ReactiveFormsModule]
})
export class InputFilterComponent implements OnInit, OnDestroy {

    public filterInput = new FormControl('');

    public hasValue = false;

    @Output()
    public valueChanged = new EventEmitter<string | null>();

    private formSubscription: Subscription | undefined;

    resetValue() {
        this.filterInput?.reset();
    }

    ngOnInit(): void {
        this.formSubscription = this.filterInput.valueChanges.subscribe(value => this.onValueChanged(value))
        this.resetValue();
    }

    ngOnDestroy(): void {
        this.formSubscription?.unsubscribe();
    }

    private onValueChanged(value: string | null) {
        this.hasValue = value != null && value != '';
        this.valueChanged.emit(value);
    }
}
