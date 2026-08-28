import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilderService } from './services/form-builder.service';
import { FieldPaletteComponent } from './components/field-palette/field-palette';
import { FormBuilderCanvasComponent } from './components/form-builder-canvas/form-builder-canvas';
import { FieldConfigComponent } from './components/field-config/field-config';
import { FormPreviewComponent } from './components/form-preview/form-preview';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    FieldPaletteComponent,
    FormBuilderCanvasComponent,
    FieldConfigComponent,
    FormPreviewComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly service = inject(FormBuilderService);

  readonly showDataModal = signal(false);
  readonly modalJson = signal('');
  readonly toast = signal<string | null>(null);

  get fieldsCount(): number {
    return this.service.fields().length;
  }

  save(): void {
    this.service.save();
    this.flash('Form saved to LocalStorage');
  }

  load(): void {
    this.service.load();
    this.flash('Form loaded from LocalStorage');
  }

  clearAll(): void {
    if (this.fieldsCount === 0) {
      return;
    }
    this.service.clearAll();
    this.flash('Form cleared');
  }

  openExport(): void {
    this.modalJson.set(this.service.exportJson());
    this.showDataModal.set(true);
  }

  openImport(): void {
    this.modalJson.set('');
    this.showDataModal.set(true);
  }

  applyImport(): void {
    const ok = this.service.importJson(this.modalJson().trim());
    if (ok) {
      this.showDataModal.set(false);
      this.flash('Form imported');
    } else {
      this.flash('Invalid JSON — could not import');
    }
  }

  copyJson(): void {
    const text = this.modalJson();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => this.flash('Copied to clipboard'));
    }
  }

  closeModal(): void {
    this.showDataModal.set(false);
  }

  private flash(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(null), 2200);
  }

  asText(event: Event): HTMLTextAreaElement {
    return event.target as HTMLTextAreaElement;
  }
}
