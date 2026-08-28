import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FormBuilderService } from '../../services/form-builder.service';
import { FieldDefinition, FieldType } from '../../models/field.model';

@Component({
  selector: 'app-field-palette',
  standalone: true,
  imports: [DragDropModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './field-palette.html',
  styleUrl: './field-palette.scss',
})
export class FieldPaletteComponent {
  private readonly service = inject(FormBuilderService);
  readonly definitions: FieldDefinition[] = this.service.definitions;

  add(type: FieldType): void {
    this.service.addField(type);
  }
}
