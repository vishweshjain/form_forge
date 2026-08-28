import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  effect,
  inject,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FormBuilderService } from '../../services/form-builder.service';
import {
  FieldConfig,
  FieldOption,
  fieldSupportsOptions,
} from '../../models/field.model';

@Component({
  selector: 'app-field-config',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './field-config.html',
  styleUrl: './field-config.scss',
})
export class FieldConfigComponent implements OnDestroy {
  private readonly service = inject(FormBuilderService);
  private readonly fb = inject(FormBuilder);

  readonly selected = this.service.selectedField;
  get supportsOptions(): boolean {
    const f = this.selected();
    return f ? fieldSupportsOptions(f.type) : false;
  }

  readonly optionsForm = signal<FormGroup>(this.fb.group({ options: this.fb.array([]) }));

  get options(): FormArray {
    return this.optionsForm().get('options') as FormArray;
  }

  private lastBuiltId: string | null = null;
  private sub?: Subscription;

  constructor() {
    effect(() => {
      const id = this.service.selectedId();
      if (id === this.lastBuiltId) {
        return;
      }
      this.lastBuiltId = id;
      this.buildOptionsForm(this.selected());
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  update(patch: Partial<FieldConfig>): void {
    const field = this.selected();
    if (field) {
      this.service.updateField(field.id, patch);
    }
  }

  asInput(event: Event): HTMLInputElement {
    return event.target as HTMLInputElement;
  }

  asCheckbox(event: Event): HTMLInputElement {
    return event.target as HTMLInputElement;
  }

  asNumber(event: Event): number | null {
    const value = (event.target as HTMLInputElement).value;
    return value === '' ? null : Number(value);
  }

  addOption(): void {
    const arr = this.optionsForm().get('options') as FormArray;
    const index = arr.length + 1;
    arr.push(this.fb.group({ label: `Option ${index}`, value: `option-${index}` }));
    this.syncOptions();
  }

  removeOption(index: number): void {
    const arr = this.optionsForm().get('options') as FormArray;
    arr.removeAt(index);
    this.syncOptions();
  }

  private syncOptions(): void {
    const field = this.selected();
    if (!field) {
      return;
    }
    const raw = (this.optionsForm().get('options') as FormArray).getRawValue();
    const options: FieldOption[] = raw.map((o: { label: string; value: string }) => ({
      label: o.label,
      value: o.value || slug(o.label),
    }));
    this.service.updateField(field.id, { options });
  }

  private buildOptionsForm(field: FieldConfig | null): void {
    this.sub?.unsubscribe();
    const opts = field?.options ?? [];
    const arr = this.fb.array(
      opts.map((o) => this.fb.group({ label: o.label, value: o.value })),
    );
    const group = this.fb.group({ options: arr });
    this.sub = group.valueChanges.subscribe(() => this.syncOptions());
    this.optionsForm.set(group);
  }
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
