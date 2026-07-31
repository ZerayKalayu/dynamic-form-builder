import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatNativeDateModule } from "@angular/material/core";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatRadioModule } from "@angular/material/radio";
import { MatSelectModule } from "@angular/material/select";
import { FieldConfig } from "../../models/field-config.model";

@Component({
  selector: "app-dynamic-field",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatRadioModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <ng-container [formGroup]="group" *ngIf="config as f">
      <!-- Text / Number -->
      <mat-form-field
        *ngIf="f.type === 'text' || f.type === 'number'"
        appearance="outline"
        class="full-width"
      >
        <mat-label>{{ f.label }}</mat-label>
        <input
          matInput
          [type]="f.type === 'number' ? 'number' : 'text'"
          [formControlName]="f.key"
          [placeholder]="f.placeholder || ''"
        />
        <mat-hint *ngIf="f.hint">{{ f.hint }}</mat-hint>
        <mat-error *ngIf="group.get(f.key)?.hasError('required')"
          >{{ f.label }} is required</mat-error
        >
        <mat-error *ngIf="group.get(f.key)?.hasError('pattern')"
          >Invalid format</mat-error
        >
        <mat-error *ngIf="group.get(f.key)?.hasError('minlength')"
          >Too short</mat-error
        >
        <mat-error *ngIf="group.get(f.key)?.hasError('maxlength')"
          >Too long</mat-error
        >
        <mat-error *ngIf="group.get(f.key)?.hasError('min')"
          >Value too small</mat-error
        >
        <mat-error *ngIf="group.get(f.key)?.hasError('max')"
          >Value too large</mat-error
        >
      </mat-form-field>

      <!-- Textarea -->
      <mat-form-field
        *ngIf="f.type === 'textarea'"
        appearance="outline"
        class="full-width"
      >
        <mat-label>{{ f.label }}</mat-label>
        <textarea
          matInput
          rows="4"
          [formControlName]="f.key"
          [placeholder]="f.placeholder || ''"
        ></textarea>
        <mat-hint *ngIf="f.hint">{{ f.hint }}</mat-hint>
        <mat-error *ngIf="group.get(f.key)?.hasError('required')"
          >{{ f.label }} is required</mat-error
        >
      </mat-form-field>

      <!-- Select -->
      <mat-form-field
        *ngIf="f.type === 'select'"
        appearance="outline"
        class="full-width"
      >
        <mat-label>{{ f.label }}</mat-label>
        <mat-select [formControlName]="f.key">
          <mat-option *ngFor="let opt of f.options" [value]="opt.value">{{
            opt.label
          }}</mat-option>
        </mat-select>
        <mat-hint *ngIf="f.hint">{{ f.hint }}</mat-hint>
        <mat-error *ngIf="group.get(f.key)?.hasError('required')"
          >{{ f.label }} is required</mat-error
        >
      </mat-form-field>

      <!-- Radio -->
      <div *ngIf="f.type === 'radio'" class="field-block">
        <label class="radio-label">{{ f.label }}</label>
        <mat-radio-group [formControlName]="f.key" class="radio-group">
          <mat-radio-button *ngFor="let opt of f.options" [value]="opt.value">
            {{ opt.label }}
          </mat-radio-button>
        </mat-radio-group>
        <mat-hint *ngIf="f.hint" class="hint-text">{{ f.hint }}</mat-hint>
      </div>

      <!-- Checkbox -->
      <div *ngIf="f.type === 'checkbox'" class="field-block">
        <mat-checkbox [formControlName]="f.key">{{ f.label }}</mat-checkbox>
        <div *ngIf="f.hint" class="hint-text">{{ f.hint }}</div>
      </div>

      <!-- Date -->
      <mat-form-field
        *ngIf="f.type === 'date'"
        appearance="outline"
        class="full-width"
      >
        <mat-label>{{ f.label }}</mat-label>
        <input matInput [matDatepicker]="picker" [formControlName]="f.key" />
        <mat-datepicker-toggle
          matIconSuffix
          [for]="picker"
        ></mat-datepicker-toggle>
        <mat-datepicker #picker></mat-datepicker>
        <mat-hint *ngIf="f.hint">{{ f.hint }}</mat-hint>
        <mat-error *ngIf="group.get(f.key)?.hasError('required')"
          >{{ f.label }} is required</mat-error
        >
      </mat-form-field>

      <!-- Color Picker -->
      <mat-form-field
        *ngIf="f.type === 'color'"
        appearance="outline"
        class="full-width"
      >
        <mat-label>{{ f.label }}</mat-label>
        <input
          matInput
          type="color"
          [formControlName]="f.key"
          [placeholder]="f.placeholder || ''"
        />
        <mat-hint *ngIf="f.hint">{{ f.hint }}</mat-hint>
        <mat-error *ngIf="group.get(f.key)?.hasError('required')"
          >{{ f.label }} is required</mat-error
        >
      </mat-form-field>

      <!-- Email -->
      <mat-form-field
        *ngIf="f.type === 'email'"
        appearance="outline"
        class="full-width"
      >
        <mat-label>{{ f.label }}</mat-label>

        <input
          matInput
          type="email"
          [formControlName]="f.key"
          [placeholder]="f.placeholder || 'name@example.com'"
          autocomplete="email"
        />

        <mat-hint *ngIf="f.hint">
          {{ f.hint }}
        </mat-hint>

        <mat-error *ngIf="group.get(f.key)?.hasError('required')">
          {{ f.label }} is required
        </mat-error>

        <mat-error *ngIf="group.get(f.key)?.hasError('email')">
          Please enter a valid email address.
        </mat-error>
      </mat-form-field>
      
      <!-- File -->
      <div *ngIf="f.type === 'file'" class="field-block">
        <label class="radio-label">{{ f.label }}</label>
        <div class="file-row">
          <button mat-stroked-button type="button" (click)="fileInput.click()">
            <mat-icon>upload_file</mat-icon>
            Choose file
          </button>
          <span class="file-name">{{ fileName || "No file selected" }}</span>
        </div>
        <input
          #fileInput
          type="file"
          hidden
          [accept]="f.accept || '*/*'"
          [multiple]="!!f.multiple"
          (change)="onFileChange($event, f.key)"
        />
        <div *ngIf="f.hint" class="hint-text">{{ f.hint }}</div>
      </div>
    </ng-container>
  `,
  styles: [
    `
      .full-width {
        width: 100%;
      }
      .field-block {
        width: 100%;
        margin-bottom: 8px;
      }
      .radio-label {
        display: block;
        font-size: 12px;
        color: rgba(0, 0, 0, 0.6);
        margin-bottom: 4px;
      }
      .radio-group {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .hint-text {
        font-size: 12px;
        color: rgba(0, 0, 0, 0.6);
        margin-top: 4px;
      }
      .file-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .file-name {
        font-size: 13px;
        color: rgba(0, 0, 0, 0.6);
      }
    `,
  ],
})
export class DynamicFieldComponent {
  @Input({ required: true }) config!: FieldConfig;
  @Input({ required: true }) group!: FormGroup;

  fileName = "";

  onFileChange(event: Event, key: string): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (files && files.length) {
      this.fileName =
        files.length === 1 ? files[0].name : `${files.length} files selected`;
      this.group
        .get(key)
        ?.setValue(files.length === 1 ? files[0] : Array.from(files));
    } else {
      this.fileName = "";
      this.group.get(key)?.setValue(null);
    }
  }
}
