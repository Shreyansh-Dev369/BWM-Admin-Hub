export type ProductStatus = 'active' | 'inactive';
export type FormStatus = 'draft' | 'published';
export type SubmissionStatus = 'submitted' | 'under_review' | 'approved' | 'rejected';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'email'
  | 'phone'
  | 'url'
  | 'date'
  | 'time'
  | 'datetime'
  | 'dropdown'
  | 'radio'
  | 'checkbox'
  | 'multiselect'
  | 'switch'
  | 'currency'
  | 'file'
  | 'image'
  | 'heading'
  | 'paragraph'
  | 'divider';

export interface FieldOption {
  id: string;
  label: string;
  value: string;
  valueModifier?: number; // Optional price impact or modifier
}

export interface FieldValidation {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  minValue?: number;
  maxValue?: number;
  decimalsAllowed?: boolean;
  currencySymbol?: string;
  allowedFileTypes?: string[];
  maxFileSizeMB?: number;
  maxFiles?: number;
  customErrorMessage?: string;
}

export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'is_empty'
  | 'is_not_empty';

export interface ConditionRule {
  fieldKey: string;
  operator: ConditionOperator;
  value?: any;
}

export interface FormField {
  id: string;
  key: string; // Internal Field Key (auto-generated, editable)
  label: string;
  type: FieldType;
  placeholder?: string;
  helpText?: string;
  defaultValue?: any;
  required: boolean;
  readOnly?: boolean;
  displayOrder: number;
  active: boolean;
  validation?: FieldValidation;
  options?: FieldOption[];
  condition?: ConditionRule;
}

export interface FormDefinition {
  id: string;
  productId: string;
  categoryId: string; // Category or Subcategory ID
  title: string;
  description?: string;
  status: FormStatus;
  version: number;
  fields: FormField[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductCategory {
  id: string;
  productId: string;
  name: string;
  slug: string;
  parentId?: string | null; // For hierarchical multi-level subcategories
  description?: string;
  icon?: string;
  displayOrder: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  code?: string;
  image?: string;
  shortDescription?: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FileReference {
  fieldKey: string;
  fileName: string;
  fileSize: number;
  fileType?: string;
  fileUrl?: string;
}

export interface FormSubmission {
  id: string;
  productId: string;
  productName: string;
  categoryId: string;
  categoryName: string;
  formId: string;
  formVersion: number;
  userDetails?: {
    name?: string;
    email?: string;
    phone?: string;
    vendorName?: string;
  };
  values: Record<string, any>;
  fileReferences?: FileReference[];
  fieldsSnapshot: FormField[]; // Preserves exact form schema at submission time
  status: SubmissionStatus;
  notes?: string;
  submittedAt: string;
}
