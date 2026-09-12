export type FieldType =
  | 'select'
  | 'radio'
  | 'text'
  | 'number'
  | 'slider'
  | 'switch'
  | 'checkbox'
  | 'textarea';

export interface FieldOption {
  label: string;
  value: string;
  description?: string;
  iconName?: string;
  valueModifier?: number; // Base valuation adjustment (+ / - ₹)
}

export interface ConditionRule {
  fieldId: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than';
  value: string | number | boolean;
}

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  helpText?: string;
  required?: boolean;
  options?: FieldOption[];
  defaultValue?: any;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  condition?: ConditionRule; // Display only when condition is met
  section: string; // Grouping section e.g. "Brand & Identification", "Hardware Specs", "Physical Condition"
}

export interface FormSchema {
  id: string;
  materialId: string;
  materialName: string;
  category: string;
  title: string;
  description: string;
  iconName: string;
  baseValuation: number;
  sections: string[];
  fields: FormField[];
  updatedAt: string;
}

export interface FormSubmission {
  id: string;
  schemaId: string;
  materialName: string;
  category: string;
  inspectorName: string;
  vendorName: string;
  submittedAt: string;
  values: Record<string, any>;
  calculatedValuation: number;
  status: 'Approved' | 'Pending Review' | 'Flagged';
  notes?: string;
}
