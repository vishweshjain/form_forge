import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl, ValidatorFn, Validators } from '@angular/forms';
import { JsonPipe } from '@angular/common';
import { FormBuilderService } from '../../services/form-builder.service';
import { FieldConfig } from '../../models/field.model';

function validatorsFor(field: FieldConfig): ValidatorFn[] {
  const validators: ValidatorFn[] = [];
  if (field.required) {
    validators.push(Validators.required);
  }
  if (field.type === 'email') {
    validators.push(Validators.email);
  }
  return validators;
}

@Component({
  selector: 'app-form-preview',
  standalone: true,
  imports: [ReactiveFormsModule, JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './form-preview.html',
  styleUrl: './form-preview.scss',
})
export class FormPreviewComponent {
  private readonly service = inject(FormBuilderService);
  private readonly fb = inject(FormBuilder);

  readonly fields = this.service.fields;
  readonly submitted = signal<Record<string, unknown> | null>(null);

  readonly form = computed<FormGroup>(() => {
    const group: Record<string, FormControl> = {};
    for (const field of this.fields()) {
      const initial = field.defaultValue ?? '';
      group[field.id] = this.fb.control(initial, validatorsFor(field));
    }
    return this.fb.group(group);
  });

  control(field: FieldConfig): FormControl {
    return this.form().get(field.id) as FormControl;
  }

  isInvalid(field: FieldConfig): boolean {
    const ctrl = this.control(field);
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  errorMessage(field: FieldConfig): string {
    const ctrl = this.control(field);
    if (!ctrl.errors) {
      return '';
    }
    if (ctrl.errors['required']) {
      return 'This field is required.';
    }
    if (ctrl.errors['email']) {
      return 'Enter a valid email address.';
    }
    return 'Invalid value.';
  }

  submit(): void {
    const form = this.form();
    if (form.invalid) {
      form.markAllAsTouched();
      this.submitted.set(null);
      return;
    }
    this.submitted.set(form.getRawValue());
  }

  reset(): void {
    const values: Record<string, unknown> = {};
    for (const field of this.fields()) {
      values[field.id] = field.defaultValue ?? '';
    }
    this.form().reset(values);
    this.submitted.set(null);
  }
}
