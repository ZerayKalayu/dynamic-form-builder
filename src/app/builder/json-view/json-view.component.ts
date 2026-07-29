import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormBuilderService } from '../../services/form-builder.service';

@Component({
  selector: 'app-json-view',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatTooltipModule, MatSnackBarModule],
  template: `
    <div class="json-toolbar">
      <button mat-stroked-button (click)="copy()">
        <mat-icon>content_copy</mat-icon>
        Copy JSON
      </button>
      <button mat-stroked-button (click)="download()">
        <mat-icon>download</mat-icon>
        Download
      </button>
      <button mat-stroked-button (click)="importInput.click()">
        <mat-icon>upload</mat-icon>
        Import JSON
      </button>
      <input #importInput type="file" accept="application/json" hidden (change)="onImport($event)" />
    </div>
    <pre class="json-pre"><code>{{ json }}</code></pre>
  `,
  styles: [
    `
      :host {
        display: block;
        padding: 16px;
      }
      .json-toolbar {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .json-pre {
        background: #1e1e2e;
        color: #cdd6f4;
        padding: 16px;
        border-radius: 8px;
        overflow: auto;
        max-height: calc(100vh - 260px);
        font-size: 13px;
        line-height: 1.5;
        margin: 0;
      }
    `
  ]
})
export class JsonViewComponent {
  @Input() json = '';

  constructor(private readonly builderService: FormBuilderService, private readonly snackBar: MatSnackBar) {}

  copy(): void {
    navigator.clipboard.writeText(this.json).then(() => {
      this.snackBar.open('JSON copied to clipboard', 'Dismiss', { duration: 2000 });
    });
  }

  download(): void {
    const blob = new Blob([this.json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'form-schema.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  onImport(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const schema = JSON.parse(reader.result as string);
        this.builderService.loadSchema(schema);
        this.snackBar.open('Schema imported', 'Dismiss', { duration: 2000 });
      } catch {
        this.snackBar.open('Invalid JSON file', 'Dismiss', { duration: 2500 });
      }
    };
    reader.readAsText(file);
    input.value = '';
  }
}
