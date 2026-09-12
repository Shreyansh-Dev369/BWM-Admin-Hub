import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Product,
  ProductCategory,
  FormDefinition,
  FormField,
  FormSubmission,
  SubmissionStatus,
} from '@/types/productFormBuilder';

interface ProductFormStore {
  // Products
  products: Product[];
  activeProductId: string;
  setActiveProductId: (id: string) => void;
  addProduct: (data: {
    name: string;
    slug?: string;
    code?: string;
    image?: string;
    shortDescription?: string;
    status?: 'active' | 'inactive';
  }) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => boolean;

  // Categories
  categories: ProductCategory[];
  addCategory: (data: Pick<ProductCategory, 'productId' | 'name' | 'slug' | 'parentId' | 'description' | 'icon' | 'status'>) => ProductCategory;
  updateCategory: (id: string, updates: Partial<ProductCategory>) => void;
  deleteCategory: (id: string) => void;

  // Form Definitions (Directly for Product or Category)
  forms: FormDefinition[];
  getFormByProductId: (productId: string) => FormDefinition | undefined;
  getFormByCategoryId: (categoryId: string) => FormDefinition | undefined;
  saveProductForm: (
    productId: string,
    fields: FormField[],
    title?: string,
    description?: string
  ) => FormDefinition;
  publishProductForm: (
    productId: string,
    fields: FormField[],
    title?: string,
    description?: string
  ) => FormDefinition;
  saveFormDraft: (
    categoryId: string,
    fields: FormField[],
    title?: string,
    description?: string
  ) => FormDefinition;
  publishForm: (
    categoryId: string,
    fields: FormField[],
    title?: string,
    description?: string
  ) => FormDefinition;
  deleteForm: (formId: string) => void;

  // Submissions
  submissions: FormSubmission[];
  submitForm: (
    submissionData: Omit<FormSubmission, 'id' | 'submittedAt'>
  ) => FormSubmission;
  updateSubmissionStatus: (
    submissionId: string,
    status: SubmissionStatus,
    notes?: string
  ) => void;
  deleteSubmission: (submissionId: string) => void;
}

// ----------------------------------------------------
// INITIAL SEED DATA FOR DEMO & TESTING
// ----------------------------------------------------

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-laptop',
    name: 'Laptop',
    slug: 'laptop',
    code: 'PRD-LAP-101',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80',
    shortDescription: 'Laptops evaluation and scrap recovery intake form.',
    status: 'active',
    createdAt: new Date(Date.now() - 3600000 * 24 * 30).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-smartphone',
    name: 'Smartphones & Mobile Devices',
    slug: 'smartphones-mobile',
    code: 'PRD-MOB-202',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80',
    shortDescription: 'Mobile phones diagnostics and recycling rate assessment.',
    status: 'active',
    createdAt: new Date(Date.now() - 3600000 * 24 * 20).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-server',
    name: 'Server Hardware & Racks',
    slug: 'server-hardware',
    code: 'PRD-SRV-303',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80',
    shortDescription: 'Enterprise servers and data center racks.',
    status: 'active',
    createdAt: new Date(Date.now() - 3600000 * 24 * 10).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const LAPTOP_FIELDS: FormField[] = [
  {
    id: 'fld-1',
    key: 'brand_manufacturer',
    label: 'Brand / Manufacturer',
    type: 'dropdown',
    placeholder: 'Select brand...',
    required: true,
    displayOrder: 1,
    active: true,
    options: [
      { id: 'opt-1', label: 'Apple MacBook Pro / Air', value: 'apple', valueModifier: 8000 },
      { id: 'opt-2', label: 'Dell / Alienware / XPS', value: 'dell', valueModifier: 4000 },
      { id: 'opt-3', label: 'Lenovo ThinkPad / Legion', value: 'lenovo', valueModifier: 3500 },
      { id: 'opt-4', label: 'HP Pavilion / Omen', value: 'hp', valueModifier: 2500 },
      { id: 'opt-5', label: 'Other Brand', value: 'other', valueModifier: 1000 },
    ],
  },
  {
    id: 'fld-2',
    key: 'ram_memory',
    label: 'System RAM Capacity',
    type: 'radio',
    defaultValue: '16gb',
    required: true,
    displayOrder: 2,
    active: true,
    options: [
      { id: 'opt-r1', label: '32 GB or Higher', value: '32gb_plus', valueModifier: 4000 },
      { id: 'opt-r2', label: '16 GB DDR4/DDR5', value: '16gb', valueModifier: 2000 },
      { id: 'opt-r3', label: '8 GB Standard', value: '8gb', valueModifier: 500 },
      { id: 'opt-r4', label: '4 GB or Less', value: '4gb', valueModifier: 0 },
    ],
  },
  {
    id: 'fld-3',
    key: 'storage_capacity',
    label: 'Storage Drive (SSD/HDD)',
    type: 'dropdown',
    defaultValue: '512gb_ssd',
    required: true,
    displayOrder: 3,
    active: true,
    options: [
      { id: 'opt-s1', label: '1TB NVMe Fast SSD', value: '1tb_ssd', valueModifier: 3000 },
      { id: 'opt-s2', label: '512GB SSD', value: '512gb_ssd', valueModifier: 1500 },
      { id: 'opt-s3', label: '256GB SSD', value: '256gb_ssd', valueModifier: 500 },
      { id: 'opt-s4', label: 'HDD Only (Mechanical)', value: 'hdd_only', valueModifier: -500 },
    ],
  },
  {
    id: 'fld-4',
    key: 'physical_condition',
    label: 'Body & Screen Condition',
    type: 'radio',
    defaultValue: 'grade_a',
    required: true,
    displayOrder: 4,
    active: true,
    options: [
      { id: 'opt-c1', label: 'Grade A - Mint (Clean screen, minimal wear)', value: 'grade_a', valueModifier: 2500 },
      { id: 'opt-c2', label: 'Grade B - Moderate Scratches / Usable', value: 'grade_b', valueModifier: 0 },
      { id: 'opt-c3', label: 'Grade C - Broken Screen / Casing Dents', value: 'grade_c', valueModifier: -3500 },
    ],
  },
  {
    id: 'fld-5',
    key: 'estimated_rate',
    label: 'Base Valuation Rate (₹)',
    type: 'currency',
    placeholder: '35000',
    defaultValue: 35000,
    required: true,
    displayOrder: 5,
    active: true,
    validation: { currencySymbol: '₹', minValue: 0 },
  },
  {
    id: 'fld-6',
    key: 'charger_included',
    label: 'Original Charger & Cable Included?',
    type: 'switch',
    defaultValue: true,
    required: false,
    displayOrder: 6,
    active: true,
  },
  {
    id: 'fld-7',
    key: 'product_photos',
    label: 'Upload Product Inspection Photos',
    type: 'image',
    required: false,
    displayOrder: 7,
    active: true,
  },
  {
    id: 'fld-8',
    key: 'remarks',
    label: 'Additional Remarks / Notes',
    type: 'textarea',
    placeholder: 'Battery health percentage, issues or serial number...',
    required: false,
    displayOrder: 8,
    active: true,
  },
];

const INITIAL_FORMS: FormDefinition[] = [
  {
    id: 'form-prod-laptop',
    productId: 'prod-laptop',
    categoryId: 'prod-laptop',
    title: 'Laptop Assessment & Valuation Form',
    description: 'Dynamic evaluation form for laptop specifications and real-time scrap rates.',
    status: 'published',
    version: 1,
    fields: LAPTOP_FIELDS,
    createdAt: new Date(Date.now() - 3600000 * 24 * 30).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_CATEGORIES: ProductCategory[] = [
  {
    id: 'cat-laptop-general',
    productId: 'prod-laptop',
    name: 'General Laptop Assessment',
    slug: 'general-laptop-assessment',
    parentId: null,
    description: 'Standard assessment criteria for laptops.',
    displayOrder: 1,
    status: 'active',
    createdAt: new Date(Date.now() - 3600000 * 24 * 30).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_SUBMISSIONS: FormSubmission[] = [
  {
    id: 'SUB-LAP-101',
    productId: 'prod-laptop',
    productName: 'Laptop',
    categoryId: 'prod-laptop',
    categoryName: 'Laptop',
    formId: 'form-prod-laptop',
    formVersion: 1,
    userDetails: {
      name: 'Rohan Sharma',
      email: 'rohan.s@apextech.in',
      phone: '+91 98765 43210',
      vendorName: 'Apex Tech Recyclers',
    },
    values: {
      brand_manufacturer: 'apple',
      ram_memory: '16gb',
      storage_capacity: '512gb_ssd',
      physical_condition: 'grade_a',
      estimated_rate: 65000,
      charger_included: true,
      remarks: 'Apple MacBook Pro M1 2020. 88% battery health.',
    },
    fieldsSnapshot: LAPTOP_FIELDS,
    status: 'approved',
    notes: 'Verified by diagnostic lab.',
    submittedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
  },
  {
    id: 'SUB-LAP-102',
    productId: 'prod-laptop',
    productName: 'Laptop',
    categoryId: 'prod-laptop',
    categoryName: 'Laptop',
    formId: 'form-prod-laptop',
    formVersion: 1,
    userDetails: {
      name: 'Vikram Mehta',
      email: 'vikram@greenwaste.org',
      phone: '+91 98231 11223',
      vendorName: 'Green Waste Solutions',
    },
    values: {
      brand_manufacturer: 'dell',
      ram_memory: '8gb',
      storage_capacity: '256gb_ssd',
      physical_condition: 'grade_b',
      estimated_rate: 28000,
      charger_included: false,
      remarks: 'Dell Latitude 7490. Light palm rest scratches.',
    },
    fieldsSnapshot: LAPTOP_FIELDS,
    status: 'submitted',
    submittedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
];

export const useProductFormStore = create<ProductFormStore>()(
  persist(
    (set, get) => ({
      products: INITIAL_PRODUCTS,
      activeProductId: 'prod-laptop',
      setActiveProductId: (id) => set({ activeProductId: id }),
      categories: INITIAL_CATEGORIES,
      forms: INITIAL_FORMS,
      submissions: INITIAL_SUBMISSIONS,

      // ----------------------------------------------------
      // PRODUCT ACTIONS
      // ----------------------------------------------------
      addProduct: (data) => {
        const slug =
          data.slug?.trim() ||
          data.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const finalSlug = slug || `product-${Date.now()}`;
        const newProduct: Product = {
          id: `prod_${Date.now()}`,
          name: data.name.trim(),
          slug: finalSlug,
          code: data.code?.trim() || `PRD-${data.name.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
          image: data.image?.trim() || 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80',
          shortDescription: data.shortDescription?.trim() || '',
          status: data.status || 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Create default initial form for this product
        const initialForm: FormDefinition = {
          id: `form_${newProduct.id}`,
          productId: newProduct.id,
          categoryId: newProduct.id,
          title: `${newProduct.name} Assessment Form`,
          description: `Custom dynamic intake form for ${newProduct.name}`,
          status: 'published',
          version: 1,
          fields: [
            {
              id: `fld_${Date.now()}_1`,
              key: 'brand_model',
              label: 'Brand / Model Name',
              type: 'text',
              placeholder: 'e.g. Standard Model',
              required: true,
              displayOrder: 1,
              active: true,
            },
            {
              id: `fld_${Date.now()}_2`,
              key: 'condition',
              label: 'Working Condition',
              type: 'radio',
              defaultValue: 'working',
              required: true,
              displayOrder: 2,
              active: true,
              options: [
                { id: 'opt_1', label: 'Grade A - Fully Working', value: 'working', valueModifier: 1000 },
                { id: 'opt_2', label: 'Grade B - Minor Flaws', value: 'minor_flaws', valueModifier: 0 },
                { id: 'opt_3', label: 'Grade C - Scrap Only', value: 'scrap', valueModifier: -500 },
              ],
            },
            {
              id: `fld_${Date.now()}_3`,
              key: 'estimated_rate',
              label: 'Estimated Valuation (₹)',
              type: 'currency',
              placeholder: '5000',
              defaultValue: 5000,
              required: true,
              displayOrder: 3,
              active: true,
              validation: { currencySymbol: '₹', minValue: 0 },
            },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          products: [newProduct, ...state.products],
          forms: [...state.forms, initialForm],
          activeProductId: newProduct.id,
        }));

        return newProduct;
      },

      updateProduct: (id, updates) => {
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id
              ? { ...p, ...updates, updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      deleteProduct: (id) => {
        const { products, forms, categories } = get();
        const nextProd = products.find((p) => p.id !== id);
        set({
          products: products.filter((p) => p.id !== id),
          forms: forms.filter((f) => f.productId !== id),
          categories: categories.filter((category) => category.productId !== id),
          activeProductId: nextProd ? nextProd.id : '',
        });
        return true;
      },

      addCategory: (data) => {
        const categoriesForProduct = get().categories.filter((category) => category.productId === data.productId);
        const now = new Date().toISOString();
        const category: ProductCategory = {
          ...data,
          id: `cat_${Date.now()}`,
          displayOrder: categoriesForProduct.length + 1,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ categories: [...state.categories, category] }));
        return category;
      },

      updateCategory: (id, updates) => {
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === id
              ? { ...category, ...updates, id: category.id, updatedAt: new Date().toISOString() }
              : category
          ),
        }));
      },

      deleteCategory: (id) => {
        set((state) => ({
          categories: state.categories.filter((category) => category.id !== id && category.parentId !== id),
          forms: state.forms.filter((form) => form.categoryId !== id),
        }));
      },

      // ----------------------------------------------------
      // FORM ACTIONS
      // ----------------------------------------------------
      getFormByProductId: (productId) => {
        const { forms } = get();
        return forms.find((f) => f.productId === productId || f.categoryId === productId);
      },

      getFormByCategoryId: (categoryId) => {
        return get().forms.find((f) => f.categoryId === categoryId);
      },

      saveProductForm: (productId, fields, title, description) => {
        const { forms, products } = get();
        const product = products.find((p) => p.id === productId);
        const existing = forms.find((f) => f.productId === productId || f.categoryId === productId);

        if (existing) {
          const updated: FormDefinition = {
            ...existing,
            title: title || existing.title,
            description: description !== undefined ? description : existing.description,
            fields: fields.map((f, idx) => ({ ...f, displayOrder: idx + 1 })),
            updatedAt: new Date().toISOString(),
          };
          set({
            forms: forms.map((f) => (f.id === existing.id ? updated : f)),
          });
          return updated;
        } else {
          const newForm: FormDefinition = {
            id: `form_${productId}`,
            productId,
            categoryId: productId,
            title: title || `${product?.name || 'Product'} Assessment Form`,
            description: description || `Custom dynamic form for ${product?.name}`,
            status: 'published',
            version: 1,
            fields: fields.map((f, idx) => ({ ...f, displayOrder: idx + 1 })),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          set({
            forms: [...forms, newForm],
          });
          return newForm;
        }
      },

      publishProductForm: (productId, fields, title, description) => {
        const { forms, products } = get();
        const product = products.find((p) => p.id === productId);
        const existing = forms.find((f) => f.productId === productId || f.categoryId === productId);
        const newVersion = existing ? existing.version + 1 : 1;

        if (existing) {
          const updated: FormDefinition = {
            ...existing,
            title: title || existing.title,
            description: description !== undefined ? description : existing.description,
            status: 'published',
            version: newVersion,
            fields: fields.map((f, idx) => ({ ...f, displayOrder: idx + 1 })),
            updatedAt: new Date().toISOString(),
          };
          set({
            forms: forms.map((f) => (f.id === existing.id ? updated : f)),
          });
          return updated;
        } else {
          const newForm: FormDefinition = {
            id: `form_${productId}`,
            productId,
            categoryId: productId,
            title: title || `${product?.name || 'Product'} Assessment Form`,
            description: description || `Custom dynamic form for ${product?.name}`,
            status: 'published',
            version: 1,
            fields: fields.map((f, idx) => ({ ...f, displayOrder: idx + 1 })),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          set({
            forms: [...forms, newForm],
          });
          return newForm;
        }
      },

      saveFormDraft: (categoryId, fields, title, description) => {
        return get().saveProductForm(categoryId, fields, title, description);
      },

      publishForm: (categoryId, fields, title, description) => {
        return get().publishProductForm(categoryId, fields, title, description);
      },

      deleteForm: (formId) => {
        set((state) => ({
          forms: state.forms.filter((f) => f.id !== formId),
        }));
      },

      // ----------------------------------------------------
      // SUBMISSION ACTIONS
      // ----------------------------------------------------
      submitForm: (submissionData) => {
        const newSubmission: FormSubmission = {
          ...submissionData,
          id: `SUB-${Date.now().toString().slice(-6)}`,
          submittedAt: new Date().toISOString(),
        };

        set((state) => ({
          submissions: [newSubmission, ...state.submissions],
        }));

        return newSubmission;
      },

      updateSubmissionStatus: (submissionId, status, notes) => {
        set((state) => ({
          submissions: state.submissions.map((s) =>
            s.id === submissionId
              ? {
                  ...s,
                  status,
                  notes: notes !== undefined ? notes : s.notes,
                }
              : s
          ),
        }));
      },

      deleteSubmission: (submissionId) => {
        set((state) => ({
          submissions: state.submissions.filter((s) => s.id !== submissionId),
        }));
      },
    }),
    {
      name: 'bwm-product-form-store',
    }
  )
);
