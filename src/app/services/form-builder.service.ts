import { Injectable, computed, signal } from '@angular/core';
import {
  FieldConfig,
  FieldDefinition,
  FieldType,
  FIELD_DEFINITIONS,
  fieldSupportsOptions,
} from '../models/field.model';

const STORAGE_KEY = 'dfb.form.schema.v1';

function uid(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `f_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function defaultValueFor(type: FieldType): unknown {
  switch (type) {
    case 'checkbox':
      return false;
    case 'number':
      return null;
    default:
      return '';
  }
}

function defaultLabelFor(type: FieldType): string {
  const def = FIELD_DEFINITIONS.find((d) => d.type === type);
  return def ? def.label : 'Field';
}

@Injectable({ providedIn: 'root' })
export class FormBuilderService {
  private readonly _fields = signal<FieldConfig[]>([]);
  private readonly _selectedId = signal<string | null>(null);

  readonly fields = this._fields.asReadonly();
  readonly selectedId = this._selectedId.asReadonly();
  readonly selectedField = computed(
    () => this._fields().find((f) => f.id === this._selectedId()) ?? null,
  );
  readonly hasFields = computed(() => this._fields().length > 0);
  readonly definitions: FieldDefinition[] = FIELD_DEFINITIONS;

  constructor() {
    this.load();
  }

  addField(type: FieldType): void {
    const field = this.createField(type);
    this._fields.update((list) => [...list, field]);
    this._selectedId.set(field.id);
    this.save();
  }

  addFieldAt(type: FieldType, index: number): void {
    const field = this.createField(type);
    this._fields.update((list) => {
      const copy = [...list];
      const clamped = Math.max(0, Math.min(index, copy.length));
      copy.splice(clamped, 0, field);
      return copy;
    });
    this._selectedId.set(field.id);
    this.save();
  }

  updateField(id: string, patch: Partial<FieldConfig>): void {
    this._fields.update((list) =>
      list.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    );
    this.save();
  }

  removeField(id: string): void {
    this._fields.update((list) => list.filter((f) => f.id !== id));
    if (this._selectedId() === id) {
      this._selectedId.set(null);
    }
    this.save();
  }

  duplicateField(id: string): void {
    const original = this._fields().find((f) => f.id === id);
    if (!original) {
      return;
    }
    const copy: FieldConfig = {
      ...original,
      id: uid(),
      label: `${original.label} (copy)`,
      options: original.options.map((o) => ({ ...o })),
    };
    this._fields.update((list) => {
      const index = list.findIndex((f) => f.id === id);
      const next = [...list];
      next.splice(index + 1, 0, copy);
      return next;
    });
    this._selectedId.set(copy.id);
    this.save();
  }

  moveField(previousIndex: number, currentIndex: number): void {
    if (previousIndex === currentIndex) {
      return;
    }
    this._fields.update((list) => {
      const copy = [...list];
      const [moved] = copy.splice(previousIndex, 1);
      copy.splice(currentIndex, 0, moved);
      return copy;
    });
    this.save();
  }

  selectField(id: string | null): void {
    this._selectedId.set(id);
  }

  clearAll(): void {
    this._fields.set([]);
    this._selectedId.set(null);
    this.save();
  }

  save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._fields()));
    } catch {
      /* storage unavailable - ignore */
    }
  }

  load(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw) as FieldConfig[];
      if (Array.isArray(parsed)) {
        this._fields.set(parsed.map((f) => this.normalize(f)));
      }
    } catch {
      /* corrupt data - ignore */
    }
  }

  exportJson(): string {
    return JSON.stringify(this._fields(), null, 2);
  }

  importJson(json: string): boolean {
    try {
      const parsed = JSON.parse(json) as FieldConfig[];
      if (!Array.isArray(parsed)) {
        return false;
      }
      this._fields.set(parsed.map((f) => this.normalize(f)));
      this._selectedId.set(null);
      this.save();
      return true;
    } catch {
      return false;
    }
  }

  private normalize(f: Partial<FieldConfig>): FieldConfig {
    const type = (f.type ?? 'text') as FieldType;
    return {
      id: f.id ?? uid(),
      type,
      label: f.label ?? defaultLabelFor(type),
      placeholder: f.placeholder ?? '',
      required: f.required ?? false,
      helpText: f.helpText ?? '',
      defaultValue: f.defaultValue ?? defaultValueFor(type),
      options:
        fieldSupportsOptions(type) && Array.isArray(f.options)
          ? f.options.map((o) => ({ label: o.label, value: o.value }))
          : [],
    };
  }

  private createField(type: FieldType): FieldConfig {
    const base: FieldConfig = {
      id: uid(),
      type,
      label: defaultLabelFor(type),
      placeholder: '',
      required: false,
      helpText: '',
      defaultValue: defaultValueFor(type),
      options: [],
    };
    if (fieldSupportsOptions(type)) {
      base.options = [
        { label: 'Option 1', value: 'option-1' },
        { label: 'Option 2', value: 'option-2' },
      ];
    }
    return base;
  }
}
