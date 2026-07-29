import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FieldConfig } from '../../models/field-config.model';
import { FormBuilderService } from '../../services/form-builder.service';

@Component({
  selector: 'app-field-properties',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule
  ],
  template: `
    <div class="panel">
      <h3 class="panel-title">Properties</h3>

      <div *ngIf="!field" class="empty-hint">
        <mat-icon>touch_app</mat-icon>
        <p>Select a field on the canvas to edit its properties</p>
      </div>

      <form *ngIf="field && form" [formGroup]="form" class="props-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Label</mat-label>
          <input matInput formControlName="label" />
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Field key (control name)</mat-label>
          <input matInput formControlName="key" />
          <mat-hint>Used as the property name in the form value / JSON</mat-hint>
        </mat-form-field>

        <mat-form-field
          *ngIf="field.type !== 'checkbox' && field.type !== 'section'"
          appearance="outline"
          class="full-width"
        >
          <mat-label>Placeholder</mat-label>
          <input matInput formControlName="placeholder" />
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Hint text</mat-label>
          <input matInput formControlName="hint" />
        </mat-form-field>

        <mat-checkbox *ngIf="field.type !== 'section'" formControlName="required" class="full-width">
          Required
        </mat-checkbox>

        <!-- Text / textarea validation -->
        <ng-container *ngIf="field.type === 'text' || field.type === 'textarea'">
          <div class="row">
            <mat-form-field appearance="outline">
              <mat-label>Min length</mat-label>
              <input matInput type="number" formControlName="minLength" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Max length</mat-label>
              <input matInput type="number" formControlName="maxLength" />
            </mat-form-field>
          </div>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Pattern (regex)</mat-label>
            <input matInput formControlName="pattern" placeholder="e.g. ^[A-Za-z]+$" />
          </mat-form-field>
        </ng-container>

        <!-- Number validation -->
        <div class="row" *ngIf="field.type === 'number'">
          <mat-form-field appearance="outline">
            <mat-label>Min</mat-label>
            <input matInput type="number" formControlName="min" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Max</mat-label>
            <input matInput type="number" formControlName="max" />
          </mat-form-field>
        </div>

        <!-- File settings -->
        <ng-container *ngIf="field.type === 'file'">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Accepted file types</mat-label>
            <input matInput formControlName="accept" placeholder="e.g. .pdf,.png or image/*" />
          </mat-form-field>
          <mat-checkbox formControlName="multiple" class="full-width">Allow multiple files</mat-checkbox>
        </ng-container>

        <!-- Options editor for select / radio -->
        <div *ngIf="field.type === 'select' || field.type === 'radio'" class="options-editor">
          <div class="options-header">
            <span>Options</span>
            <button mat-stroked-button type="button" (click)="addOption()">
              <mat-icon>add</mat-icon>
              Add option
            </button>
          </div>
          <div formArrayName="options" class="options-list">
            <div *ngFor="let opt of optionsArray.controls; let i = index" [formGroupName]="i" class="option-row">
              <mat-form-field appearance="outline" class="option-label">
                <mat-label>Label</mat-label>
                <input matInput formControlName="label" (blur)="syncOptionValue(i)" />
              </mat-form-field>
              <mat-form-field appearance="outline" class="option-value">
                <mat-label>Value</mat-label>
                <input matInput formControlName="value" />
              </mat-form-field>
              <button
                mat-icon-button
                type="button"
                matTooltip="Remove option"
                [disabled]="optionsArray.length <= 1"
                (click)="removeOption(i)"
              >
                <mat-icon>close</mat-icon>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .panel {
        padding: 16px;
        height: 100%;
        overflow-y: auto;
      }
      .panel-title {
        margin: 0 0 12px 0;
        font-size: 14px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: rgba(0, 0, 0, 0.6);
      }
      .empty-hint {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        color: rgba(0, 0, 0, 0.4);
        padding: 32px 12px;
      }
      .empty-hint mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
        margin-bottom: 8px;
      }
      .props-form {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .full-width {
        width: 100%;
      }
      .row {
        display: flex;
        gap: 12px;
      }
      .row mat-form-field {
        flex: 1;
      }
      .options-editor {
        margin-top: 8px;
      }
      .options-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        font-size: 13px;
        font-weight: 500;
        color: rgba(0, 0, 0, 0.7);
      }
      .options-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .option-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .option-label {
        flex: 2;
      }
      .option-value {
        flex: 1;
      }
    `
  ]
})
export class FieldPropertiesComponent implements OnChanges {
  @Input() field: FieldConfig | null = null;

  form: FormGroup | null = null;
  private suppressEmit = false;

  constructor(private readonly fb: FormBuilder, private readonly builderService: FormBuilderService) {}

  get optionsArray(): FormArray {
    return this.form?.get('options') as FormArray;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['field']) {
      this.buildForm();
    }
  }

  private buildForm(): void {
    if (!this.field) {
      this.form = null;
      return;
    }
    const f = this.field;
    this.form = this.fb.group({
      label: [f.label, Validators.required],
      key: [f.key, Validators.required],
      placeholder: [f.placeholder ?? ''],
      hint: [f.hint ?? ''],
      required: [!!f.required],
      minLength: [f.minLength ?? null],
      maxLength: [f.maxLength ?? null],
      pattern: [f.pattern ?? ''],
      min: [f.min ?? null],
      max: [f.max ?? null],
      accept: [f.accept ?? ''],
      multiple: [!!f.multiple],
      options: this.fb.array((f.options ?? []).map((o) => this.fb.group({ label: o.label, value: o.value })))
    });

    this.form.valueChanges.subscribe((value) => {
      if (this.suppressEmit || !this.field) return;
      this.builderService.updateField(this.field.id, {
        label: value.label,
        key: value.key,
        placeholder: value.placeholder || undefined,
        hint: value.hint || undefined,
        required: value.required,
        minLength: value.minLength ?? undefined,
        maxLength: value.maxLength ?? undefined,
        pattern: value.pattern || undefined,
        min: value.min ?? undefined,
        max: value.max ?? undefined,
        accept: value.accept || undefined,
        multiple: value.multiple,
        options: value.options
      });
    });
  }

  addOption(): void {
    const n = this.optionsArray.length + 1;
    this.optionsArray.push(this.fb.group({ label: `Option ${n}`, value: `option_${n}` }));
  }

  removeOption(index: number): void {
    this.optionsArray.removeAt(index);
  }

  /** Keep the value in sync with the label for convenience when the user hasn't customized it */
  syncOptionValue(index: number): void {
    const group = this.optionsArray.at(index);
    const label: string = group.get('label')?.value ?? '';
    const currentValue: string = group.get('value')?.value ?? '';
    if (!currentValue || /^option_\d+$|^option$/.test(currentValue)) {
      const slug = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      group.get('value')?.setValue(slug || currentValue, { emitEvent: false });
    }
  }
}
