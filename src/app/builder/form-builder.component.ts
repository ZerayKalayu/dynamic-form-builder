import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { MatTabsModule } from "@angular/material/tabs";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatTooltipModule } from "@angular/material/tooltip";
import { FormSchema } from "../models/field-config.model";
import { FormBuilderService } from "../services/form-builder.service";
import { DynamicFormComponent } from "../dynamic-form/dynamic-form.component";
import { FieldPaletteComponent } from "./field-palette/field-palette.component";
import { FieldPropertiesComponent } from "./field-properties/field-properties.component";
import { FormCanvasComponent } from "./form-canvas/form-canvas.component";
import { JsonViewComponent } from "./json-view/json-view.component";

@Component({
  selector: "app-form-builder",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatToolbarModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTooltipModule,
    MatSnackBarModule,
    FieldPaletteComponent,
    FormCanvasComponent,
    FieldPropertiesComponent,
    JsonViewComponent,
    DynamicFormComponent,
  ],
  template: `
    <mat-toolbar color="primary" class="toolbar">
      <!--<mat-icon class="brand-icon">dashboard_customize</mat-icon> -->
      <img src="assets/logo.svg" alt="Civitas Mesob" class="brand-logo" />
      <span class="brand">Civitas Mesob — Form Builder</span>

      <mat-form-field
        appearance="outline"
        class="title-field"
        subscriptSizing="dynamic"
      >
        <input
          matInput
          [ngModel]="schema.title"
          (ngModelChange)="setTitle($event)"
          placeholder="Form title"
        />
      </mat-form-field>

      <span class="spacer"></span>

      <button mat-stroked-button color="warn" (click)="resetForm()">
        <mat-icon>restart_alt</mat-icon>
        New Form
      </button>
    </mat-toolbar>

    <mat-tab-group class="tabs" animationDuration="150ms">
      <!-- DESIGN TAB -->
      <mat-tab label="Form Definition(Design)">
        <div class="design-layout">
          <aside class="pane palette-pane">
            <app-field-palette></app-field-palette>
          </aside>

          <main class="pane canvas-pane">
            <app-form-canvas
              [fields]="schema.fields"
              [selectedId]="selectedFieldId"
            ></app-form-canvas>
          </main>

          <aside class="pane properties-pane">
            <app-field-properties
              [field]="selectedField"
            ></app-field-properties>
          </aside>
        </div>
      </mat-tab>

      <!-- PREVIEW TAB -->
      <mat-tab label="Form Preview">
        <div class="preview-layout">
          <app-dynamic-form
            [schema]="schema"
            (submitted)="onPreviewSubmit($event)"
          ></app-dynamic-form>
        </div>
      </mat-tab>

      <!-- JSON TAB -->
      <mat-tab label="JSON Schema">
        <app-json-view [json]="jsonSchema"></app-json-view>
      </mat-tab>
    </mat-tab-group>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        height: 100vh;
      }
      .toolbar {
        display: flex;
        gap: 16px;
        flex: 0 0 auto;
      }
      .brand-logo {
        height: 36px;
        width: 36px;
        margin-right: 4px;
        border-radius: 4px;
      }
      .brand {
        font-weight: 600;
        letter-spacing: 0.02em;
        white-space: nowrap;
      }
      .title-field {
        width: 280px;
        margin-top: 14px;
      }
      .title-field input {
        color: #fff;
      }
      ::ng-deep .title-field .mat-mdc-text-field-wrapper {
        background: rgba(255, 255, 255, 0.12);
      }
      .spacer {
        flex: 1;
      }
      .tabs {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }
      ::ng-deep .tabs .mat-mdc-tab-body-wrapper {
        flex: 1 1 auto;
      }
      .design-layout {
        display: grid;
        grid-template-columns: 260px 1fr 320px;
        height: 100%;
        overflow: hidden;
      }
      .pane {
        overflow-y: auto;
        height: 100%;
      }
      .palette-pane {
        border-right: 1px solid rgba(0, 0, 0, 0.1);
        background: #fafafa;
      }
      .canvas-pane {
        padding: 20px;
        background: #f0f1f5;
      }
      .properties-pane {
        border-left: 1px solid rgba(0, 0, 0, 0.1);
        background: #fafafa;
      }
      .preview-layout {
        padding: 24px;
        display: flex;
        justify-content: center;
      }
    `,
  ],
})
export class FormBuilderComponent {
  constructor(
    private readonly builderService: FormBuilderService,
    private readonly snackBar: MatSnackBar,
  ) {}

  get schema(): FormSchema {
    return this.builderService.schema();
  }

  get selectedFieldId(): string | null {
    return this.builderService.selectedFieldId();
  }

  get selectedField() {
    return this.builderService.selectedField();
  }

  get jsonSchema(): string {
    return this.builderService.jsonSchema();
  }

  setTitle(title: string): void {
    this.builderService.setTitle(title);
  }

  resetForm(): void {
    this.builderService.resetSchema();
  }

  onPreviewSubmit(value: Record<string, unknown>): void {
    console.log("Form submitted:", value);
    this.snackBar.open(
      "Form submitted — check the console for the value",
      "Dismiss",
      { duration: 3000 },
    );
  }
}
