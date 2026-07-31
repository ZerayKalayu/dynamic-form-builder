import { CommonModule } from '@angular/common';
import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FIELD_TYPE_DEFINITIONS, FieldTypeDefinition } from '../../models/field-config.model';

@Component({
  selector: 'app-field-palette',
  standalone: true,
  imports: [CommonModule, MatIconModule, CdkDropList, CdkDrag],
  template: `
    <h3 class="panel-title">Form Elements</h3>
    <div
      cdkDropList
      id="palette-list"
      [cdkDropListData]="fieldTypes"
      [cdkDropListConnectedTo]="['canvas-list']"
      [cdkDropListSortingDisabled]="true"
      class="palette-list"
    >
      <div
        *ngFor="let ft of fieldTypes"
        cdkDrag
        [cdkDragData]="ft"
        class="palette-item"
        [cdkDragPreviewClass]="'palette-drag-preview'"
      >
        <mat-icon>{{ ft.icon }}</mat-icon>
        <span>{{ ft.label }}</span>
        <div class="drag-placeholder" *cdkDragPlaceholder></div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        padding: 16px;
      }
      .panel-title {
        margin: 0 0 12px 0;
        font-size: 14px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: rgba(0, 0, 0, 0.6);
      }
      .palette-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-height: 40px;
      }
      .palette-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 8px;
        background: #f5f5f7;
        cursor: grab;
        border: 1px solid transparent;
        transition: background 0.15s, border-color 0.15s;
        font-size: 14px;
      }
      .palette-item:hover {
        background: #ececee;
        border-color: rgba(0, 0, 0, 0.08);
      }
      .palette-item mat-icon {
        color: #3f51b5;
      }
      .drag-placeholder {
        display: none;
      }
    `
  ]
})
export class FieldPaletteComponent {
  readonly fieldTypes: FieldTypeDefinition[] = FIELD_TYPE_DEFINITIONS;
}
