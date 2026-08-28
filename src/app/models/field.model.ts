export type FieldType =
  | 'text'
  | 'email'
  | 'number'
  | 'password'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'date';

export interface FieldOption {
  label: string;
  value: string;
}

export interface FieldConfig {
  id: string;
  type: FieldType;
  label: string;
  placeholder: string;
  required: boolean;
  helpText: string;
  defaultValue: unknown;
  options: FieldOption[];
}

export interface FieldDefinition {
  type: FieldType;
  label: string;
  description: string;
  icon: string;
}

export const FIELD_DEFINITIONS: FieldDefinition[] = [
  {
    type: 'text',
    label: 'Text',
    description: 'Single line text input',
    icon: 'M4 7h16M4 12h12M4 17h8',
  },
  {
    type: 'email',
    label: 'Email',
    description: 'Email address with validation',
    icon: 'M3 7l9 6 9-6M3 7v10a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z',
  },
  {
    type: 'number',
    label: 'Number',
    description: 'Numeric input',
    icon: 'M9 3L7 21M17 3l-2 18M3 9h18M3 15h18',
  },
  {
    type: 'password',
    label: 'Password',
    description: 'Masked secret input',
    icon: 'M5 11a7 7 0 0 1 14 0v3h1a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h1v-3zm4 3h6',
  },
  {
    type: 'select',
    label: 'Select',
    description: 'Dropdown with options',
    icon: 'M4 6h16M4 12h16M4 18h16M9 9l3 3 3-3',
  },
  {
    type: 'checkbox',
    label: 'Checkbox',
    description: 'Boolean toggle',
    icon: 'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm3 7l3 3 5-5',
  },
  {
    type: 'radio',
    label: 'Radio',
    description: 'Single choice from options',
    icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  },
  {
    type: 'date',
    label: 'Date',
    description: 'Date picker',
    icon: 'M7 3v3m10-3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
  },
];

export const FIELD_TYPES_WITH_OPTIONS: FieldType[] = ['select', 'radio'];

export function fieldSupportsOptions(type: FieldType): boolean {
  return FIELD_TYPES_WITH_OPTIONS.includes(type);
}
