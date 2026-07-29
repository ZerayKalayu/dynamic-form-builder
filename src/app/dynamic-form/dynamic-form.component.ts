import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { FieldConfig, FormSchema } from '../models/field-config.model';
import { FormBuilderService } from '../services/form-builder.service';
import { DynamicFieldComponent } from './dynamic-field/dynamic-field.component';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatCardModule, DynamicFieldComponent],
  template: `
    <form *ngIf="form" [formGroup]="form" (ngSubmit)="onSubmit()" class="dynamic-form">
      <h2 *ngIf="schema?.title">{{ schema?.title }}</h2>
      <p *ngIf="schema?.description" class="form-description">{{ schema?.description }}</p>

      <ng-container *ngFor="let field of schema?.fields">
        <ng-container *ngTemplateOutlet="fieldTpl; context: { field: field, group: form }"></ng-container>
      </ng-container>

      <div class="actions" *ngIf="showSubmit">
        <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
          Submit
        </button>
        <button mat-button type="button" (click)="form.reset()">Reset</button>
      </div>
    </form>

    <!-- Recursive template: sections render a nested form group, everything else renders a field -->
    <ng-template #fieldTpl let-field="field" let-group="group">
      <mat-card *ngIf="field.type === 'section'" class="section-card" appearance="outlined">
        <h3>{{ field.label }}</h3>
        <ng-container [formGroup]="group">
          <div [formGroupName]="field.key" class="section-body">
            <ng-container *ngFor="let child of field.children">
              <ng-container
                *ngTemplateOutlet="fieldTpl; context: { field: child, group: $any(group).get(field.key) }"
              ></ng-container>
            </ng-container>
          </div>
        </ng-container>
      </mat-card>

      <app-dynamic-field
        *ngIf="field.type !== 'section'"
        [config]="field"
        [group]="$any(group)"
      ></app-dynamic-field>
    </ng-template>
  `,
  styles: [
    `
      .dynamic-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
        max-width: 640px;
      }
      .form-description {
        margin-top: -8px;
        color: rgba(0, 0, 0, 0.6);
      }
      .section-card {
        padding: 16px;
      }
      .section-card h3 {
        margin: 0 0 12px 0;
      }
      .section-body {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .actions {
        display: flex;
        gap: 12px;
        margin-top: 8px;
      }
    `
  ]
})
export class DynamicFormComponent implements OnChanges {
  /** Provide a schema and the component will build its own FormGroup */
  @Input() schema: FormSchema | null = null;
  /** Or provide an already-built FormGroup (e.g. from FormBuilderService) to stay in sync with a builder */
  @Input() externalForm: FormGroup | null = null;
  @Input() showSubmit = true;

  @Output() submitted = new EventEmitter<Record<string, unknown>>();

  form: FormGroup | null = null;

  constructor(private readonly builderService: FormBuilderService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['externalForm'] && this.externalForm) {
      this.form = this.externalForm;
      return;
    }
    if (changes['schema'] && this.schema) {
      this.form = this.builderService.buildFormGroup(this.schema.fields);
    }
  }

  onSubmit(): void {
    if (this.form?.valid) {
      this.submitted.emit(this.form.getRawValue());
    } else {
      this.form?.markAllAsTouched();
    }
  }
}
