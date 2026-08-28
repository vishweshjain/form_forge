import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormBuilderService } from '../../services/form-builder.service';
import { FieldType, FIELD_DEFINITIONS } from '../../models/field.model';

const ICONS: Record<FieldType, string> = FIELD_DEFINITIONS.reduce(
  (acc, def) => {
    acc[def.type] = def.icon;
    return acc;
  },
  {} as Record<FieldType, string>,
);

@Component({
  selector: 'app-form-builder-canvas',
  standalone: true,
  imports: [DragDropModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './form-builder-canvas.html',
  styleUrl: './form-builder-canvas.scss',
})
export class FormBuilderCanvasComponent {
  private readonly service = inject(FormBuilderService);

  readonly fields = this.service.fields;
  readonly selectedId = this.service.selectedId;
  readonly icons = ICONS;

  iconFor(type: FieldType): string {
    return ICONS[type];
  }

  drop(event: CdkDragDrop<unknown>): void {
    if (event.previousContainer === event.container) {
      this.service.moveField(event.previousIndex, event.currentIndex);
    } else {
      const type = event.item.data as FieldType;
      this.service.addFieldAt(type, event.currentIndex);
    }
  }

  select(id: string): void {
    this.service.selectField(id);
  }

  duplicate(id: string): void {
    this.service.duplicateField(id);
  }

  remove(id: string): void {
    this.service.removeField(id);
  }

  clearAll(): void {
    this.service.clearAll();
  }
}
