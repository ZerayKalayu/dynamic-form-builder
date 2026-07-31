import { CommonModule } from "@angular/common";
import { CdkDrag, CdkDragDrop, CdkDropList } from "@angular/cdk/drag-drop";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatTooltipModule } from "@angular/material/tooltip";
import {
  FieldConfig,
  FieldTypeDefinition,
} from "../../models/field-config.model";
import { FormBuilderService } from "../../services/form-builder.service";

@Component({
  selector: "app-form-canvas",
  standalone: true,
  imports: [
    CommonModule,
    CdkDropList,
    CdkDrag,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  template: `
    <div
      cdkDropList
      [id]="listId"
      [cdkDropListData]="fields"
      [cdkDropListConnectedTo]="connectedLists"
      (cdkDropListDropped)="onDrop($event)"
      class="canvas-list"
      [class.empty]="fields.length === 0 && !parentId"
    >
      <div *ngIf="fields.length === 0 && !parentId" class="empty-state">
        <mat-icon>drag_indicator</mat-icon>
        <p>Drag fields here from the palette to start building your form</p>
      </div>

      <div
        *ngFor="let field of fields"
        cdkDrag
        [cdkDragData]="field"
        class="field-card"
        [style.width]="field.layout?.width ?? '650px'"
        [class.selected]="selectedId === field.id"
        (click)="select(field.id, $event)"
      >
        <div class="field-card-header">
          <mat-icon class="drag-handle" cdkDragHandle>drag_indicator</mat-icon>
          <mat-icon class="type-icon">{{ iconFor(field) }}</mat-icon>
          <span class="field-label">{{ field.label }}</span>
          <span class="field-key">{{ field.key }}</span>
          <span class="spacer"></span>
          <button
            mat-icon-button
            matTooltip="Duplicate"
            (click)="duplicate(field.id, $event)"
          >
            <mat-icon>content_copy</mat-icon>
          </button>
          <button
            mat-icon-button
            matTooltip="Delete"
            (click)="remove(field.id, $event)"
          >
            <mat-icon>delete_outline</mat-icon>
          </button>
        </div>

        <!-- Nested drop zone for sections -->
        <div *ngIf="field.type === 'section'" class="section-nested">
          <app-form-canvas
            [fields]="field.children || []"
            [parentId]="field.id"
            [selectedId]="selectedId"
            (fieldSelected)="fieldSelected.emit($event)"
          ></app-form-canvas>
        </div>

        <!-- Resize Handle -->
        <div
          class="resize-handle"
          (mousedown)="startResize(field, $event)"
        ></div>

        <div class="drag-placeholder" *cdkDragPlaceholder></div>
      </div>
    </div>
  `,
  styles: [
    `
      .canvas-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-height: 80px;
      }
      .canvas-list.empty {
        min-height: 320px;
        border: 2px dashed rgba(0, 0, 0, 0.15);
        border-radius: 12px;
      }
      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 320px;
        color: rgba(0, 0, 0, 0.4);
        text-align: center;
        padding: 24px;
      }
      .empty-state mat-icon {
        font-size: 36px;
        width: 36px;
        height: 36px;
        margin-bottom: 8px;
      }
      .field-card {
        position: relative;
        background: #fff;
        border: 1px solid rgba(0, 0, 0, 0.1);
        border-radius: 10px;
        padding: 10px 12px;
        cursor: pointer;
        transition:
          border-color 0.15s,
          box-shadow 0.15s;
      }
      .field-card:hover {
        border-color: rgba(63, 81, 181, 0.4);
      }
      .field-card.selected {
        border-color: #3f51b5;
        box-shadow: 0 0 0 1px #3f51b5;
      }
      .field-card-header {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .drag-handle {
        cursor: grab;
        color: rgba(0, 0, 0, 0.4);
      }
      .type-icon {
        color: #3f51b5;
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
      .field-label {
        font-weight: 500;
        font-size: 14px;
      }
      .field-key {
        font-size: 12px;
        color: rgba(0, 0, 0, 0.4);
        font-family: "Roboto Mono", monospace;
      }
      .spacer {
        flex: 1;
      }
      .section-nested {
        margin: 10px 0 0 28px;
        padding: 10px;
        border-left: 2px solid rgba(63, 81, 181, 0.25);
        min-height: 48px;
      }
      /* Old placeholder style
       .drag-placeholder {
       display: none;
      }
      */
      .drag-placeholder {
        height: 52px;
        border: 2px dashed #d0d0d0;
        border-radius: 10px;
        background: #f5f5f5;
      }

      /* Floating card while dragging */
      .cdk-drag-preview {
        background: #f5f5f5;
        color: #424242;
        border: 1px solid #d6d6d6;
        border-radius: 10px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.18);
      }

      /* Highlight the canvas while dragging */
      .canvas-list.cdk-drop-list-dragging {
        background: #fafafa;
        border-radius: 12px;
        transition: background 0.2s ease;
      }

      /* Smooth movement after dropping */
      .cdk-drag-animating {
        transition: transform 200ms ease;
      }

      /* Keep icons and text readable */
      .cdk-drag-preview .field-label,
      .cdk-drag-preview .field-key,
      .cdk-drag-preview .type-icon,
      .cdk-drag-preview .drag-handle,
      .cdk-drag-preview mat-icon {
        color: #424242 !important;
      }
      .palette-drag-preview {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 8px;
        background: #e0e0e0;
        border: 1px solid rgba(0, 0, 0, 0.12);
        font-size: 14px;
      }

      .resize-handle {
        position: absolute;
        right: -6px;
        bottom: -6px;

        width: 12px;
        height: 12px;

        background: #3f51b5;
        border-radius: 50%;

        cursor: ew-resize;
      }
    `,
  ],
})
export class FormCanvasComponent {
  /** Root call passes no parentId; nested calls (inside a section) pass the section's id */
  @Input() parentId?: string;
  @Input() fields: FieldConfig[] = [];
  @Input() selectedId: string | null = null;

  @Output() fieldSelected = new EventEmitter<string>();

  constructor(private readonly builderService: FormBuilderService) {}

  get listId(): string {
    return this.parentId ? `canvas-list-${this.parentId}` : "canvas-list";
  }

  /** Every canvas drop-list (root + every section) must be connected to each other + the palette,
   *  so a field can be dragged in/out of sections and reordered anywhere. */
  get connectedLists(): string[] {
    return ["palette-list", ...this.allCanvasListIds()];
  }

  private allCanvasListIds(): string[] {
    const ids: string[] = ["canvas-list"];
    const walk = (fields: FieldConfig[]) => {
      for (const f of fields) {
        if (f.type === "section") {
          ids.push(`canvas-list-${f.id}`);
          walk(f.children ?? []);
        }
      }
    };
    walk(this.builderService.schema().fields);
    return ids;
  }

  iconFor(field: FieldConfig): string {
    const icons: Record<string, string> = {
      text: "short_text",
      number: "tag",
      textarea: "notes",
      select: "arrow_drop_down_circle",
      radio: "radio_button_checked",
      checkbox: "check_box",
      date: "event",
      file: "upload_file",
      section: "view_agenda",
    };
    return icons[field.type] ?? "help_outline";
  }

  select(id: string, event: Event): void {
    event.stopPropagation();
    this.builderService.selectField(id);
    this.fieldSelected.emit(id);
  }

  remove(id: string, event: Event): void {
    event.stopPropagation();
    this.builderService.removeField(id);
  }

  duplicate(id: string, event: Event): void {
    event.stopPropagation();
    this.builderService.duplicateField(id);
  }

  private resizingField: FieldConfig | null = null;
  private startX = 0;
  private startWidth = 0;

  startResize(field: FieldConfig, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.resizingField = field;
    this.startX = event.clientX;
    this.startWidth = parseInt(field.layout?.width || "200", 10);
    document.addEventListener("mousemove", this.onResizing);
    document.addEventListener("mouseup", this.stopResize);
  }

  onResizing = (event: MouseEvent) => {
    if (!this.resizingField) return;
    const delta = event.clientX - this.startX;
    const newWidth = this.startWidth + delta;
    this.resizingField.layout = {
      ...this.resizingField.layout,
      width: `${newWidth}px`,
    };
  };

  stopResize = () => {
  this.resizingField = null;
  document.removeEventListener("mousemove", this.onResizing);
  document.removeEventListener("mouseup", this.stopResize);
};


  onDrop(
    event: CdkDragDrop<
      FieldConfig[],
      FieldConfig[] | FieldTypeDefinition[],
      FieldConfig | FieldTypeDefinition
    >,
  ): void {
    const fromPaletteId = event.previousContainer.id === "palette-list";

    if (fromPaletteId) {
      // A brand-new field type was dropped from the palette
      const def = event.item.data as FieldTypeDefinition;
      this.builderService.addField(def.type, event.currentIndex, this.parentId);
      return;
    }

    if (event.previousContainer === event.container) {
      // Reordering within the same list
      this.builderService.moveField(
        this.parentId,
        event.previousIndex,
        event.currentIndex,
      );
    } else {
      // Moved between two different canvas lists (e.g. in/out of a section)
      const fromParentId = extractParentId(event.previousContainer.id);
      const toParentId = extractParentId(event.container.id);
      this.builderService.transferField(
        fromParentId,
        toParentId,
        event.previousIndex,
        event.currentIndex,
      );
    }
  }
}

function extractParentId(listId: string): string | undefined {
  const prefix = "canvas-list-";
  return listId.startsWith(prefix) ? listId.slice(prefix.length) : undefined;
}
