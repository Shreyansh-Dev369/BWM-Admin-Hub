import { create } from 'zustand';
import { FormSchema, FormField, FormSubmission } from '@/types/formBuilder';
import { INITIAL_FORM_SCHEMAS } from '@/mock/formTemplates';

interface FormBuilderStore {
  schemas: FormSchema[];
  activeSchemaId: string;
  formValues: Record<string, any>;
  submissions: FormSubmission[];
  
  // Actions
  setActiveSchemaId: (schemaId: string) => void;
  setFormValue: (fieldId: string, value: any) => void;
  setFormValues: (values: Record<string, any>) => void;
  resetFormValues: () => void;
  selectMaterialBySchema: (schemaId: string) => void;
  
  // Schema Editor Actions
  addFieldToSchema: (schemaId: string, field: FormField) => void;
  addOptionToField: (schemaId: string, fieldId: string, optionLabel: string, valueModifier?: number) => void;
  updateFieldInSchema: (schemaId: string, fieldId: string, updatedField: Partial<FormField>) => void;
  removeFieldFromSchema: (schemaId: string, fieldId: string) => void;
  createCustomSchema: (schema: Omit<FormSchema, 'id' | 'updatedAt'>) => string;
  deleteSchema: (schemaId: string) => void;
  cloneSchema: (schemaId: string) => string;
  updateSchemaMeta: (schemaId: string, updates: Partial<Omit<FormSchema, 'id' | 'fields' | 'sections'>>) => void;
  
  // Section Actions
  addSectionToSchema: (schemaId: string, sectionName: string) => void;
  renameSectionInSchema: (schemaId: string, oldName: string, newName: string) => void;
  deleteSectionFromSchema: (schemaId: string, sectionName: string) => void;
  reorderSections: (schemaId: string, newSections: string[]) => void;
  moveField: (schemaId: string, fieldId: string, direction: 'up' | 'down') => void;
  
  // Submissions Actions
  submitForm: (inspectorName: string, vendorName: string, notes?: string) => FormSubmission;
  deleteSubmission: (submissionId: string) => void;
  
  // Valuation Engine
  calculateValuation: () => {
    baseValuation: number;
    specModifiers: number;
    totalValuation: number;
    breakdown: { label: string; amount: number }[];
  };
}

const INITIAL_SUBMISSIONS: FormSubmission[] = [
  {
    id: 'SUB-9801',
    schemaId: 'schema-laptop',
    materialName: 'Laptops (Complete)',
    category: 'E-Waste',
    inspectorName: 'Devon Lane (Lead Quality Tech)',
    vendorName: 'Apex Electronics Solutions',
    submittedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    values: {
      brand: 'apple',
      model_name: 'MacBook Pro M2 14"',
      processor: 'apple_m',
      storage_type: 'nvme_ssd',
      ssd_capacity: '512gb',
      ram_size: '16gb',
      screen_condition: 'flawless',
      body_condition: 'mint',
      battery_condition: 'battery_80',
      charger_included: true,
      functional_status: 'fully_functional',
    },
    calculatedValuation: 28300,
    status: 'Approved',
    notes: 'Unit passed hardware stress diagnostics. Mint condition grade A+ refurbish candidate.',
  },
  {
    id: 'SUB-9802',
    schemaId: 'schema-laptop',
    materialName: 'Laptops (Complete)',
    category: 'E-Waste',
    inspectorName: 'Sarah Jenkins',
    vendorName: 'GreenTech Scrap Corp',
    submittedAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    values: {
      brand: 'dell',
      model_name: 'Latitude 5410',
      processor: 'i5',
      storage_type: 'sata_ssd',
      ssd_capacity: '256gb',
      ram_size: '8gb',
      screen_condition: 'minor_scratches',
      body_condition: 'good',
      battery_condition: 'battery_50',
      charger_included: false,
      functional_status: 'fully_functional',
    },
    calculatedValuation: 13200,
    status: 'Approved',
    notes: 'Operational office laptop batch. Minor casing scuffs.',
  },
  {
    id: 'SUB-9803',
    schemaId: 'schema-copper',
    materialName: 'Copper Wire (Bare)',
    category: 'Metals',
    inspectorName: 'Marcus Vance',
    vendorName: 'Metro Metal Recyclers',
    submittedAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    values: {
      scrap_grade: 'bare_bright_1',
      copper_purity: '99.9',
      sheath_material: 'none',
      contamination_percent: 0.5,
      net_weight: 450,
    },
    calculatedValuation: 427500,
    status: 'Approved',
    notes: 'High grade bright copper lot. Verified with spectrometer.',
  },
];

export const useFormBuilderStore = create<FormBuilderStore>((set, get) => ({
  schemas: INITIAL_FORM_SCHEMAS,
  activeSchemaId: 'schema-laptop',
  formValues: {
    brand: 'dell',
    processor: 'i7',
    storage_type: 'nvme_ssd',
    ssd_capacity: '512gb',
    ram_size: '16gb',
    screen_condition: 'flawless',
    body_condition: 'good',
    battery_condition: 'battery_80',
    charger_included: true,
    functional_status: 'fully_functional',
  },
  submissions: INITIAL_SUBMISSIONS,

  setActiveSchemaId: (schemaId) => {
    const schema = get().schemas.find((s) => s.id === schemaId);
    if (!schema) return;

    // Set default initial form values for the schema
    const defaultValues: Record<string, any> = {};
    schema.fields.forEach((f) => {
      if (f.defaultValue !== undefined) {
        defaultValues[f.id] = f.defaultValue;
      } else if (f.options && f.options.length > 0) {
        defaultValues[f.id] = f.options[0].value;
      }
    });

    set({
      activeSchemaId: schemaId,
      formValues: defaultValues,
    });
  },

  setFormValue: (fieldId, value) => {
    set((state) => ({
      formValues: {
        ...state.formValues,
        [fieldId]: value,
      },
    }));
  },

  setFormValues: (values) => {
    set({ formValues: values });
  },

  resetFormValues: () => {
    const schema = get().schemas.find((s) => s.id === get().activeSchemaId);
    if (!schema) return;

    const defaultValues: Record<string, any> = {};
    schema.fields.forEach((f) => {
      if (f.defaultValue !== undefined) {
        defaultValues[f.id] = f.defaultValue;
      } else if (f.options && f.options.length > 0) {
        defaultValues[f.id] = f.options[0].value;
      }
    });

    set({ formValues: defaultValues });
  },

  selectMaterialBySchema: (schemaId) => {
    get().setActiveSchemaId(schemaId);
  },

  // Schema Editor Actions
  addFieldToSchema: (schemaId, field) => {
    set((state) => ({
      schemas: state.schemas.map((s) => {
        if (s.id !== schemaId) return s;
        const sections = s.sections.includes(field.section)
          ? s.sections
          : [...s.sections, field.section];
        return {
          ...s,
          sections,
          fields: [...s.fields, field],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  },

  addOptionToField: (schemaId, fieldId, optionLabel, valueModifier = 0) => {
    const optionValue = optionLabel.toLowerCase().replace(/[^a-z0-9]/g, '_');
    set((state) => ({
      schemas: state.schemas.map((s) => {
        if (s.id !== schemaId) return s;
        return {
          ...s,
          fields: s.fields.map((f) => {
            if (f.id !== fieldId) return f;
            const existingOptions = f.options || [];
            return {
              ...f,
              options: [...existingOptions, { label: optionLabel, value: optionValue, valueModifier }],
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
      formValues: {
        ...state.formValues,
        [fieldId]: optionValue,
      },
    }));
  },

  updateFieldInSchema: (schemaId, fieldId, updatedField) => {
    set((state) => ({
      schemas: state.schemas.map((s) => {
        if (s.id !== schemaId) return s;
        return {
          ...s,
          fields: s.fields.map((f) => (f.id === fieldId ? { ...f, ...updatedField } : f)),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  },

  removeFieldFromSchema: (schemaId, fieldId) => {
    set((state) => ({
      schemas: state.schemas.map((s) => {
        if (s.id !== schemaId) return s;
        return {
          ...s,
          fields: s.fields.filter((f) => f.id !== fieldId),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  },

  createCustomSchema: (newSchemaData) => {
    const newId = `schema-custom-${Date.now()}`;
    const newSchema: FormSchema = {
      ...newSchemaData,
      id: newId,
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({
      schemas: [...state.schemas, newSchema],
      activeSchemaId: newId,
      formValues: {},
    }));

    return newId;
  },

  deleteSchema: (schemaId) => {
    const { schemas, activeSchemaId } = get();
    if (schemas.length <= 1) return; // Keep at least one schema

    const remainingSchemas = schemas.filter((s) => s.id !== schemaId);
    const newActiveId = activeSchemaId === schemaId ? remainingSchemas[0].id : activeSchemaId;

    set({
      schemas: remainingSchemas,
      activeSchemaId: newActiveId,
    });
    get().setActiveSchemaId(newActiveId);
  },

  cloneSchema: (schemaId) => {
    const { schemas } = get();
    const sourceSchema = schemas.find((s) => s.id === schemaId);
    if (!sourceSchema) return schemaId;

    const newId = `schema-copy-${Date.now()}`;
    const clonedSchema: FormSchema = {
      ...sourceSchema,
      id: newId,
      title: `${sourceSchema.title} (Copy)`,
      materialName: `${sourceSchema.materialName} (Copy)`,
      materialId: `MAT-COPY-${Date.now().toString().slice(-4)}`,
      updatedAt: new Date().toISOString(),
      fields: sourceSchema.fields.map((f) => ({ ...f, id: `${f.id}_copy` })),
    };

    set((state) => ({
      schemas: [...state.schemas, clonedSchema],
      activeSchemaId: newId,
    }));
    get().setActiveSchemaId(newId);

    return newId;
  },

  updateSchemaMeta: (schemaId, updates) => {
    set((state) => ({
      schemas: state.schemas.map((s) => (s.id === schemaId ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s)),
    }));
  },

  // Section Management
  addSectionToSchema: (schemaId, sectionName) => {
    if (!sectionName.trim()) return;
    set((state) => ({
      schemas: state.schemas.map((s) => {
        if (s.id !== schemaId) return s;
        if (s.sections.includes(sectionName.trim())) return s;
        return {
          ...s,
          sections: [...s.sections, sectionName.trim()],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  },

  renameSectionInSchema: (schemaId, oldName, newName) => {
    if (!newName.trim() || oldName === newName) return;
    set((state) => ({
      schemas: state.schemas.map((s) => {
        if (s.id !== schemaId) return s;
        return {
          ...s,
          sections: s.sections.map((sec) => (sec === oldName ? newName.trim() : sec)),
          fields: s.fields.map((f) => (f.section === oldName ? { ...f, section: newName.trim() } : f)),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  },

  deleteSectionFromSchema: (schemaId, sectionName) => {
    set((state) => ({
      schemas: state.schemas.map((s) => {
        if (s.id !== schemaId) return s;
        const remainingSections = s.sections.filter((sec) => sec !== sectionName);
        const fallbackSection = remainingSections[0] || 'General';
        return {
          ...s,
          sections: remainingSections.length > 0 ? remainingSections : ['General'],
          fields: s.fields.map((f) => (f.section === sectionName ? { ...f, section: fallbackSection } : f)),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  },

  reorderSections: (schemaId, newSections) => {
    set((state) => ({
      schemas: state.schemas.map((s) => (s.id === schemaId ? { ...s, sections: newSections, updatedAt: new Date().toISOString() } : s)),
    }));
  },

  moveField: (schemaId, fieldId, direction) => {
    set((state) => ({
      schemas: state.schemas.map((s) => {
        if (s.id !== schemaId) return s;
        const index = s.fields.findIndex((f) => f.id === fieldId);
        if (index === -1) return s;

        const newFields = [...s.fields];
        if (direction === 'up' && index > 0) {
          const temp = newFields[index - 1];
          newFields[index - 1] = newFields[index];
          newFields[index] = temp;
        } else if (direction === 'down' && index < newFields.length - 1) {
          const temp = newFields[index + 1];
          newFields[index + 1] = newFields[index];
          newFields[index] = temp;
        }

        return {
          ...s,
          fields: newFields,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  },

  // Submissions Actions
  submitForm: (inspectorName, vendorName, notes) => {
    const { activeSchemaId, schemas, formValues, calculateValuation } = get();
    const schema = schemas.find((s) => s.id === activeSchemaId)!;
    const valuationResult = calculateValuation();

    const newSubmission: FormSubmission = {
      id: `SUB-${Math.floor(1000 + Math.random() * 9000)}`,
      schemaId: activeSchemaId,
      materialName: schema.materialName,
      category: schema.category,
      inspectorName,
      vendorName,
      submittedAt: new Date().toISOString(),
      values: { ...formValues },
      calculatedValuation: valuationResult.totalValuation,
      status: 'Approved',
      notes,
    };

    set((state) => ({
      submissions: [newSubmission, ...state.submissions],
    }));

    return newSubmission;
  },

  deleteSubmission: (submissionId) => {
    set((state) => ({
      submissions: state.submissions.filter((sub) => sub.id !== submissionId),
    }));
  },

  // Valuation Calculation Engine
  calculateValuation: () => {
    const { activeSchemaId, schemas, formValues } = get();
    const schema = schemas.find((s) => s.id === activeSchemaId);

    if (!schema) {
      return { baseValuation: 0, specModifiers: 0, totalValuation: 0, breakdown: [] };
    }

    let baseValuation = schema.baseValuation;
    let specModifiers = 0;
    const breakdown: { label: string; amount: number }[] = [
      { label: `Base Material Valuation (${schema.materialName})`, amount: baseValuation },
    ];

    schema.fields.forEach((field) => {
      const val = formValues[field.id];
      if (val === undefined || val === null) return;

      // If field has options with valueModifier
      if (field.options) {
        const selectedOpt = field.options.find((opt) => opt.value === val);
        if (selectedOpt && selectedOpt.valueModifier) {
          specModifiers += selectedOpt.valueModifier;
          breakdown.push({
            label: `${field.label}: ${selectedOpt.label}`,
            amount: selectedOpt.valueModifier,
          });
        }
      }

      // Handle net weight or numeric multiplier
      if (field.type === 'number' && (field.id === 'net_weight' || field.id === 'net_tonnes' || field.id === 'weight_kg' || field.id === 'quantity_units')) {
        const weight = Number(val) || 1;
        if (weight > 1) {
          const totalWeightMultiplier = baseValuation * (weight - 1);
          specModifiers += totalWeightMultiplier;
          breakdown.push({
            label: `Quantity / Weight Multiplier (${weight} units/kg/tons)`,
            amount: totalWeightMultiplier,
          });
        }
      }

      // Handle sliders or contamination deductions
      if (field.type === 'slider' && field.id === 'contamination_percent') {
        const deduction = -Math.round(baseValuation * (Number(val) / 100));
        if (deduction !== 0) {
          specModifiers += deduction;
          breakdown.push({
            label: `Contamination Penalty (-${val}%)`,
            amount: deduction,
          });
        }
      }
    });

    const totalValuation = Math.max(0, baseValuation + specModifiers);

    return {
      baseValuation,
      specModifiers,
      totalValuation,
      breakdown,
    };
  },
}));
