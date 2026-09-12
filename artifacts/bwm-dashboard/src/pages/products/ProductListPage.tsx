import { useState, useEffect } from 'react';
import { useProductFormStore } from '@/hooks/useProductFormStore';
import { Product, FormField, FieldType, FieldOption, FormSubmission } from '@/types/productFormBuilder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Plus, Trash2, Edit3, ArrowUp, ArrowDown, Save, PlayCircle,
  Eye, CheckCircle2, Package, Sparkles, Sliders, Type, AlignLeft,
  Hash, DollarSign, Radio, ListOrdered, ToggleLeft, Image, FileUp,
  Send, RefreshCw, Layers, Check, Clock, AlertCircle, FileText,
  ChevronDown, ChevronUp, Settings2
} from 'lucide-react';

const FIELD_TYPES: { type: FieldType; label: string; icon: any }[] = [
  { type: 'text', label: 'Single-line Text', icon: Type },
  { type: 'dropdown', label: 'Dropdown Menu', icon: ListOrdered },
  { type: 'radio', label: 'Radio Choices', icon: Radio },
  { type: 'number', label: 'Number Quantity', icon: Hash },
  { type: 'currency', label: 'Currency Rate (₹)', icon: DollarSign },
  { type: 'switch', label: 'Yes/No Switch', icon: ToggleLeft },
  { type: 'image', label: 'Photo Upload', icon: Image },
  { type: 'file', label: 'File Upload (PDF/Doc)', icon: FileUp },
  { type: 'textarea', label: 'Multi-line Notes', icon: AlignLeft },
];

export function ProductListPage() {
  const { toast } = useToast();
  const {
    products,
    activeProductId,
    setActiveProductId,
    addProduct,
    updateProduct,
    deleteProduct,
    forms,
    getFormByProductId,
    saveProductForm,
    submissions,
    submitForm,
  } = useProductFormStore();

  const activeProduct = products.find((p) => p.id === activeProductId) || products[0];

  // Active Tab: fields | preview | submissions
  const [activeTab, setActiveTab] = useState<'fields' | 'preview' | 'submissions'>('fields');

  // Fields State for current product
  const [fields, setFields] = useState<FormField[]>([]);
  const [formTitle, setFormTitle] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // New / Edit Product Modal
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');

  // Delete Product Confirmation
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  // Live Preview & Test State
  const [testValues, setTestValues] = useState<Record<string, any>>({});
  const [testErrors, setTestErrors] = useState<Record<string, string>>({});
  const [submitterName, setSubmitterName] = useState('Rahul Deshmukh');
  const [vendorName, setVendorName] = useState('Apex Recyclers');
  const [submittedReceipt, setSubmittedReceipt] = useState<FormSubmission | null>(null);

  // Submission Detail Modal
  const [viewingSubmission, setViewingSubmission] = useState<FormSubmission | null>(null);

  // Expanded Choices Field Index
  const [expandedChoicesIdx, setExpandedChoicesIdx] = useState<number | null>(null);

  // Load product form when active product changes
  useEffect(() => {
    if (activeProduct) {
      const prodForm = getFormByProductId(activeProduct.id);
      if (prodForm) {
        setFields(JSON.parse(JSON.stringify(prodForm.fields)));
        setFormTitle(prodForm.title || `${activeProduct.name} Assessment Form`);
      } else {
        const defaultFields: FormField[] = [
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
        ];
        setFields(defaultFields);
        setFormTitle(`${activeProduct.name} Assessment Form`);
      }
      setHasUnsavedChanges(false);
      setTestValues({});
      setTestErrors({});
      setSubmittedReceipt(null);
    }
  }, [activeProduct?.id]);

  if (!activeProduct) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-sm text-muted-foreground">No products available.</p>
        <Button onClick={() => handleOpenCreateProduct()} className="gap-2 rounded-xl">
          <Plus className="w-4 h-4" /> Create First Product
        </Button>
      </div>
    );
  }

  // Product Modal
  const handleOpenCreateProduct = () => {
    setEditingProduct(null);
    setProductName('');
    setProductDescription('');
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductName(prod.name);
    setProductDescription(prod.shortDescription || '');
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = () => {
    if (!productName.trim()) {
      toast({ title: 'Validation Error', description: 'Product name is required.', variant: 'destructive' });
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: productName.trim(),
        shortDescription: productDescription.trim(),
      });
      toast({ title: 'Product Updated', description: `Updated ${productName.trim()}.` });
    } else {
      const created = addProduct({
        name: productName.trim(),
        shortDescription: productDescription.trim(),
      });
      setActiveProductId(created.id);
      toast({ title: 'Product Created', description: `Created new product ${productName.trim()}.` });
    }

    setIsProductModalOpen(false);
  };

  const handleConfirmDeleteProduct = () => {
    if (deletingProductId) {
      deleteProduct(deletingProductId);
      setDeletingProductId(null);
      toast({ title: 'Product Deleted', description: 'Product and all fields were removed.' });
    }
  };

  // Field Actions
  const handleAddField = () => {
    const nextNum = fields.length + 1;
    const timestamp = Date.now().toString().slice(-4);
    const newField: FormField = {
      id: `fld_${Date.now()}_${timestamp}`,
      key: `field_${nextNum}_${timestamp}`,
      label: `Question ${nextNum}`,
      type: 'text',
      placeholder: 'Enter answer...',
      required: true,
      displayOrder: nextNum,
      active: true,
    };

    setFields([...fields, newField]);
    setHasUnsavedChanges(true);
    toast({ title: 'Field Added', description: `Added "${newField.label}".` });
  };

  const handleUpdateField = (index: number, updates: Partial<FormField>) => {
    const copy = [...fields];
    copy[index] = { ...copy[index], ...updates };
    setFields(copy);
    setHasUnsavedChanges(true);
  };

  const handleDeleteField = (index: number) => {
    const copy = fields.filter((_, i) => i !== index);
    setFields(copy.map((f, i) => ({ ...f, displayOrder: i + 1 })));
    setHasUnsavedChanges(true);
    toast({ title: 'Field Removed', description: 'Deleted field.' });
  };

  const handleMoveField = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= fields.length) return;
    const copy = [...fields];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    setFields(copy.map((f, i) => ({ ...f, displayOrder: i + 1 })));
    setHasUnsavedChanges(true);
  };

  // Option actions
  const handleAddOption = (fieldIndex: number) => {
    const field = fields[fieldIndex];
    const currentOptions = field.options || [];
    const optNum = currentOptions.length + 1;
    const newOpt: FieldOption = {
      id: `opt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      label: `Choice ${optNum}`,
      value: `choice_${optNum}`,
      valueModifier: 0,
    };
    handleUpdateField(fieldIndex, { options: [...currentOptions, newOpt] });
  };

  const handleUpdateOption = (fieldIndex: number, optIndex: number, updates: Partial<FieldOption>) => {
    const field = fields[fieldIndex];
    const opts = [...(field.options || [])];
    opts[optIndex] = { ...opts[optIndex], ...updates };
    handleUpdateField(fieldIndex, { options: opts });
  };

  const handleDeleteOption = (fieldIndex: number, optIndex: number) => {
    const field = fields[fieldIndex];
    const opts = (field.options || []).filter((_, i) => i !== optIndex);
    handleUpdateField(fieldIndex, { options: opts });
  };

  // Save Form
  const handleSaveForm = () => {
    saveProductForm(activeProduct.id, fields, formTitle);
    setHasUnsavedChanges(false);
    toast({
      title: 'Form Saved & Published!',
      description: `Saved ${fields.length} dynamic fields for ${activeProduct.name}.`,
    });
  };

  // Test Runner Actions
  const handleTestValueChange = (key: string, val: any) => {
    setTestValues((prev) => ({ ...prev, [key]: val }));
    if (testErrors[key]) {
      setTestErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleTestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    for (const field of fields) {
      if (!field.active) continue;
      const val = testValues[field.key] ?? field.defaultValue;
      if (field.required) {
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
          errors[field.key] = `${field.label} is required.`;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      setTestErrors(errors);
      toast({ title: 'Validation Error', description: 'Please complete all required fields.', variant: 'destructive' });
      return;
    }

    const newSub = submitForm({
      productId: activeProduct.id,
      productName: activeProduct.name,
      categoryId: activeProduct.id,
      categoryName: activeProduct.name,
      formId: `form_${activeProduct.id}`,
      formVersion: 1,
      userDetails: {
        name: submitterName,
        vendorName: vendorName,
      },
      values: testValues,
      fieldsSnapshot: fields,
      status: 'submitted',
    });

    setSubmittedReceipt(newSub);
    toast({ title: 'Form Submitted Successfully!', description: `Generated submission record #${newSub.id}.` });
  };

  const productSubmissions = submissions.filter(
    (s) => s.productId === activeProduct.id || s.categoryName === activeProduct.name
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      
      {/* 1. HORIZONTAL PRODUCT SELECTOR & HEADER BAR */}
      <div className="bg-card border rounded-3xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left Product Title & Pills */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-muted-foreground shrink-0">
            <Package className="w-4 h-4 text-primary" /> Products:
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {products.map((prod) => {
              const isSelected = prod.id === activeProduct.id;
              return (
                <div key={prod.id} className="flex items-center gap-1">
                  <button
                    onClick={() => setActiveProductId(prod.id)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border flex items-center gap-1.5',
                      isSelected
                        ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                        : 'bg-muted/40 text-foreground/80 hover:bg-muted border-border/60'
                    )}
                  >
                    <span>{prod.name}</span>
                  </button>

                  {isSelected && (
                    <div className="flex items-center">
                      <button
                        onClick={() => handleOpenEditProduct(prod)}
                        className="h-7 w-7 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
                        title="Edit Name"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      {products.length > 1 && (
                        <button
                          onClick={() => setDeletingProductId(prod.id)}
                          className="h-7 w-7 rounded-full hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <Button
              size="sm"
              variant="outline"
              onClick={handleOpenCreateProduct}
              className="h-7 text-[11px] font-bold gap-1 rounded-full border-dashed"
            >
              <Plus className="w-3 h-3" /> New Product
            </Button>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
          <Button
            size="sm"
            onClick={handleAddField}
            className="gap-1.5 text-xs font-bold rounded-full h-9 px-4 bg-primary/10 text-primary hover:bg-primary/20"
          >
            <Plus className="w-3.5 h-3.5" /> Add Field
          </Button>

          <Button
            size="sm"
            onClick={handleSaveForm}
            className="gap-1.5 text-xs font-bold rounded-full h-9 px-5 bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            <Save className="w-3.5 h-3.5" /> Save Form
          </Button>
        </div>
      </div>

      {/* 2. MAIN HORIZONTAL FORM BUILDER CONTAINER */}
      <div className="bg-card border rounded-3xl p-6 shadow-xs space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
          <div className="space-y-0.5">
            <h1 className="text-lg font-black text-foreground tracking-tight flex items-center gap-2">
              <span>{activeProduct.name} Dynamic Form</span>
              <Badge variant="outline" className="text-[10px] font-mono">
                {fields.length} Fields
              </Badge>
              {hasUnsavedChanges && (
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-full border border-amber-300">
                  ● Unsaved
                </span>
              )}
            </h1>
          </div>

          <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)}>
            <TabsList className="bg-muted/60 p-1 rounded-full h-9 border">
              <TabsTrigger
                value="fields"
                className="gap-1.5 text-xs font-bold rounded-full px-4 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <Sliders className="w-3.5 h-3.5 text-primary" />
                <span>Fields ({fields.length})</span>
              </TabsTrigger>

              <TabsTrigger
                value="preview"
                className="gap-1.5 text-xs font-bold rounded-full px-4 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <PlayCircle className="w-3.5 h-3.5 text-primary" />
                <span>Preview & Test</span>
              </TabsTrigger>

              <TabsTrigger
                value="submissions"
                className="gap-1.5 text-xs font-bold rounded-full px-4 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                <span>Submissions ({productSubmissions.length})</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* TAB 1: HORIZONTAL FIELDS LIST BUILDER */}
        {activeTab === 'fields' && (
          <div className="space-y-3">
            
            {/* Table Header Bar for Horizontal Alignment */}
            <div className="hidden md:grid grid-cols-12 gap-3 px-4 py-2 bg-muted/40 rounded-2xl text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-4">Field Name / Question</div>
              <div className="col-span-3">Input Type</div>
              <div className="col-span-2 text-center">Required</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            {fields.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground border-2 border-dashed rounded-3xl space-y-3 bg-muted/10">
                <Sparkles className="w-10 h-10 mx-auto text-muted-foreground/40" />
                <p className="text-sm font-semibold">No fields in this form yet.</p>
                <Button onClick={handleAddField} className="gap-2 rounded-xl font-bold">
                  <Plus className="w-4 h-4" /> Add First Field
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {fields.map((field, fIdx) => {
                  const hasOptions = ['dropdown', 'radio'].includes(field.type);
                  const isOptionsOpen = expandedChoicesIdx === fIdx;

                  return (
                    <div
                      key={field.id || fIdx}
                      className="p-3 sm:p-3.5 rounded-2xl border bg-card hover:border-primary/40 transition-all shadow-2xs space-y-2.5"
                    >
                      {/* SINGLE SLEEK HORIZONTAL ROW */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                        
                        {/* 1. Field Number */}
                        <div className="hidden md:flex col-span-1 justify-center">
                          <span className="w-6 h-6 rounded-full bg-primary/10 text-primary font-black text-xs flex items-center justify-center">
                            {fIdx + 1}
                          </span>
                        </div>

                        {/* 2. Field Name Input (Horizontal Flex) */}
                        <div className="col-span-1 md:col-span-4 flex items-center gap-2">
                          <span className="md:hidden w-5 h-5 rounded-full bg-primary/10 text-primary font-black text-[10px] flex items-center justify-center shrink-0">
                            {fIdx + 1}
                          </span>
                          <Input
                            value={field.label}
                            onChange={(e) => {
                              const newLabel = e.target.value;
                              const newKey = newLabel.toLowerCase().replace(/[^a-z0-9_]/g, '_');
                              handleUpdateField(fIdx, { label: newLabel, key: newKey });
                            }}
                            placeholder="e.g. Brand, RAM, Condition, Price"
                            className="rounded-xl text-xs h-9 bg-background font-semibold flex-1"
                          />
                        </div>

                        {/* 3. Input Type Select */}
                        <div className="col-span-1 md:col-span-3">
                          <Select
                            value={field.type}
                            onValueChange={(val: FieldType) => {
                              const updates: Partial<FormField> = { type: val };
                              if (['dropdown', 'radio'].includes(val) && (!field.options || field.options.length === 0)) {
                                updates.options = [
                                  { id: 'opt_1', label: 'Option 1', value: 'option_1', valueModifier: 500 },
                                  { id: 'opt_2', label: 'Option 2', value: 'option_2', valueModifier: 0 },
                                ];
                              }
                              handleUpdateField(fIdx, updates);
                            }}
                          >
                            <SelectTrigger className="rounded-xl text-xs h-9 bg-background">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                              {FIELD_TYPES.map((t) => (
                                <SelectItem key={t.type} value={t.type}>
                                  {t.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* 4. Required Switch */}
                        <div className="col-span-1 md:col-span-2 flex items-center justify-between md:justify-center gap-2">
                          <span className="md:hidden text-xs text-muted-foreground">Required:</span>
                          <div className="flex items-center gap-1.5">
                            <Switch
                              checked={field.required}
                              onCheckedChange={(checked) => handleUpdateField(fIdx, { required: checked })}
                            />
                            <span className="text-[11px] font-semibold text-muted-foreground hidden lg:inline">
                              {field.required ? 'Req' : 'Opt'}
                            </span>
                          </div>
                        </div>

                        {/* 5. Row Actions (Reorder, Choices toggle, Delete) */}
                        <div className="col-span-1 md:col-span-2 flex items-center justify-end gap-1">
                          {hasOptions && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setExpandedChoicesIdx(isOptionsOpen ? null : fIdx)}
                              className={cn(
                                'h-8 px-2.5 text-[11px] font-bold rounded-xl gap-1 border',
                                isOptionsOpen ? 'bg-primary/10 border-primary text-primary' : 'text-muted-foreground'
                              )}
                              title="Edit Choices"
                            >
                              <span>{field.options?.length || 0} Choices</span>
                              {isOptionsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={fIdx === 0}
                            onClick={() => handleMoveField(fIdx, 'up')}
                            className="h-8 w-8 p-0 text-muted-foreground rounded-lg"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={fIdx === fields.length - 1}
                            onClick={() => handleMoveField(fIdx, 'down')}
                            className="h-8 w-8 p-0 text-muted-foreground rounded-lg"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteField(fIdx)}
                            className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10 rounded-lg"
                            title="Delete Field"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>

                      </div>

                      {/* EXPANDABLE HORIZONTAL CHOICES MANAGER (FOR DROPDOWN / RADIO) */}
                      {hasOptions && isOptionsOpen && (
                        <div className="p-3 bg-muted/20 border rounded-xl space-y-2 text-xs animate-in fade-in-50 duration-200">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[11px] text-primary uppercase">
                              Answer Choices & Price Impact (₹):
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAddOption(fIdx)}
                              className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                            >
                              <Plus className="w-3 h-3" /> Add Choice
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                            {field.options?.map((opt, optIdx) => (
                              <div key={opt.id || optIdx} className="flex items-center gap-1.5 p-1.5 rounded-xl border bg-background">
                                <Input
                                  value={opt.label}
                                  onChange={(e) => handleUpdateOption(fIdx, optIdx, {
                                    label: e.target.value,
                                    value: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
                                  })}
                                  placeholder="Choice Label"
                                  className="rounded-lg text-xs h-7 flex-1 border-none shadow-none focus-visible:ring-0 p-1"
                                />
                                <Input
                                  type="number"
                                  value={opt.valueModifier || 0}
                                  onChange={(e) => handleUpdateOption(fIdx, optIdx, { valueModifier: Number(e.target.value) })}
                                  placeholder="± ₹"
                                  className="rounded-lg text-xs h-7 w-16 font-mono bg-muted/40 p-1"
                                  title="Price Modifier (₹)"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleDeleteOption(fIdx, optIdx)}
                                  className="text-muted-foreground hover:text-destructive p-1"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  );
                })}

                <div className="pt-2 flex justify-center">
                  <Button
                    onClick={handleAddField}
                    variant="outline"
                    className="gap-2 text-xs font-bold rounded-full h-9 px-6 border-dashed"
                  >
                    <Plus className="w-3.5 h-3.5 text-primary" /> Add Another Field
                  </Button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: HORIZONTAL RESPONSIVE PREVIEW & TEST FILL */}
        {activeTab === 'preview' && (
          <div className="space-y-6">
            {submittedReceipt ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-lg font-black text-foreground">Form Submitted Successfully!</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Audit submission <strong>#{submittedReceipt.id}</strong> recorded for {activeProduct.name}.
                </p>

                <div className="p-4 bg-background border rounded-2xl max-w-xl mx-auto text-left text-xs space-y-2">
                  <div className="font-bold border-b pb-1">Captured Values:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {Object.entries(submittedReceipt.values).map(([k, v]) => {
                      const fDef = fields.find((f) => f.key === k);
                      return (
                        <div key={k} className="p-2 rounded-lg bg-muted/20 border flex justify-between">
                          <span className="text-muted-foreground text-[11px] truncate">{fDef?.label || k}:</span>
                          <strong className="text-foreground text-xs truncate font-mono ml-2">{String(v)}</strong>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Button
                  onClick={() => {
                    setSubmittedReceipt(null);
                    setTestValues({});
                  }}
                  className="gap-2 rounded-xl font-bold bg-primary text-primary-foreground"
                >
                  <RefreshCw className="w-4 h-4" /> Fill Form Again
                </Button>
              </div>
            ) : (
              <form onSubmit={handleTestSubmit} className="space-y-5">
                
                {/* Horizontal Submitter strip */}
                <div className="p-4 bg-muted/20 border rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold">Submitter Name</Label>
                    <Input
                      value={submitterName}
                      onChange={(e) => setSubmitterName(e.target.value)}
                      className="rounded-xl text-xs h-9 bg-background"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold">Vendor Organization</Label>
                    <Input
                      value={vendorName}
                      onChange={(e) => setVendorName(e.target.value)}
                      className="rounded-xl text-xs h-9 bg-background"
                    />
                  </div>
                </div>

                {/* HORIZONTAL 2-COLUMN GRID FOR QUESTIONS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {fields.map((field) => {
                    const currentVal = testValues[field.key] ?? field.defaultValue ?? '';
                    const error = testErrors[field.key];

                    return (
                      <div
                        key={field.id}
                        className={cn(
                          'p-4 rounded-2xl border bg-card space-y-2',
                          ['textarea', 'image', 'file'].includes(field.type) ? 'md:col-span-2' : ''
                        )}
                      >
                        <Label className="text-xs font-semibold flex items-center justify-between">
                          <span>
                            {field.label}
                            {field.required && <span className="text-rose-500 font-bold ml-1">*</span>}
                          </span>
                        </Label>

                        {field.type === 'text' && (
                          <Input
                            value={currentVal}
                            onChange={(e) => handleTestValueChange(field.key, e.target.value)}
                            placeholder={field.placeholder || 'Enter value...'}
                            className={cn('rounded-xl text-xs h-9', error && 'border-rose-500')}
                          />
                        )}

                        {field.type === 'textarea' && (
                          <Textarea
                            value={currentVal}
                            onChange={(e) => handleTestValueChange(field.key, e.target.value)}
                            placeholder={field.placeholder || 'Enter notes...'}
                            className={cn('rounded-xl text-xs resize-none h-20', error && 'border-rose-500')}
                          />
                        )}

                        {field.type === 'number' && (
                          <Input
                            type="number"
                            value={currentVal}
                            onChange={(e) => handleTestValueChange(field.key, e.target.value === '' ? '' : Number(e.target.value))}
                            placeholder={field.placeholder || '0'}
                            className={cn('rounded-xl text-xs h-9 font-mono', error && 'border-rose-500')}
                          />
                        )}

                        {field.type === 'currency' && (
                          <div className="relative">
                            <span className="absolute left-3 top-2 text-xs text-muted-foreground font-bold">₹</span>
                            <Input
                              type="number"
                              value={currentVal}
                              onChange={(e) => handleTestValueChange(field.key, e.target.value === '' ? '' : Number(e.target.value))}
                              placeholder="0.00"
                              className={cn('pl-8 rounded-xl text-xs h-9 font-mono font-bold', error && 'border-rose-500')}
                            />
                          </div>
                        )}

                        {field.type === 'dropdown' && (
                          <Select
                            value={currentVal}
                            onValueChange={(val) => handleTestValueChange(field.key, val)}
                          >
                            <SelectTrigger className={cn('rounded-xl text-xs h-9 bg-background', error && 'border-rose-500')}>
                              <SelectValue placeholder="Select option..." />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                              {field.options?.map((opt) => (
                                <SelectItem key={opt.id || opt.value} value={opt.value}>
                                  {opt.label} {opt.valueModifier ? `(${opt.valueModifier > 0 ? `+₹${opt.valueModifier}` : `-₹${Math.abs(opt.valueModifier)}`})` : ''}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}

                        {field.type === 'radio' && (
                          <RadioGroup
                            value={currentVal}
                            onValueChange={(val) => handleTestValueChange(field.key, val)}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1"
                          >
                            {field.options?.map((opt) => {
                              const isChecked = currentVal === opt.value;
                              return (
                                <label
                                  key={opt.id || opt.value}
                                  className={cn(
                                    'flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all',
                                    isChecked
                                      ? 'border-primary bg-primary/5 font-bold shadow-2xs'
                                      : 'border-border/60 hover:bg-muted/20'
                                  )}
                                >
                                  <div className="flex items-center gap-2">
                                    <RadioGroupItem value={opt.value} id={`${field.key}_${opt.value}`} />
                                    <span className="text-xs">{opt.label}</span>
                                  </div>
                                  {opt.valueModifier ? (
                                    <span className={cn(
                                      'text-[10px] font-mono font-bold px-1.5 py-0.5 rounded',
                                      opt.valueModifier > 0 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' : 'text-rose-600 bg-rose-50 dark:bg-rose-950/20'
                                    )}>
                                      {opt.valueModifier > 0 ? `+₹${opt.valueModifier}` : `-₹${Math.abs(opt.valueModifier)}`}
                                    </span>
                                  ) : null}
                                </label>
                              );
                            })}
                          </RadioGroup>
                        )}

                        {field.type === 'switch' && (
                          <div className="flex items-center justify-between p-2.5 rounded-xl border bg-muted/10">
                            <span className="text-xs font-semibold">Enable Option</span>
                            <Switch
                              checked={Boolean(currentVal)}
                              onCheckedChange={(checked) => handleTestValueChange(field.key, checked)}
                            />
                          </div>
                        )}

                        {(field.type === 'image' || field.type === 'file') && (
                          <div className="p-3 border-2 border-dashed rounded-xl text-center text-xs text-muted-foreground bg-muted/5">
                            Click or drag to attach files / photos
                          </div>
                        )}

                        {error && (
                          <p className="text-[11px] font-bold text-rose-500 flex items-center gap-1 pt-0.5">
                            <AlertCircle className="w-3 h-3" /> {error}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 border-t flex justify-end">
                  <Button
                    type="submit"
                    className="gap-2 font-bold rounded-full px-8 h-11 bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
                  >
                    <Send className="w-4 h-4" /> Submit Assessment
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: SUBMISSIONS HISTORY */}
        {activeTab === 'submissions' && (
          <div className="space-y-3">
            {productSubmissions.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground border border-dashed rounded-3xl space-y-2">
                <FileText className="w-10 h-10 mx-auto text-muted-foreground/40" />
                <p className="text-xs font-semibold">No submissions recorded for {activeProduct.name} yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {productSubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    onClick={() => setViewingSubmission(sub)}
                    className="p-4 rounded-2xl border bg-card hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer shadow-2xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-foreground">{sub.id}</span>
                        <Badge variant="outline" className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20">
                          {sub.status}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Submitted by <strong className="text-foreground">{sub.userDetails?.name || 'Anonymous'}</strong> ({sub.userDetails?.vendorName || 'Vendor'}) • {new Date(sub.submittedAt).toLocaleDateString()}
                      </div>
                    </div>

                    <Button size="sm" variant="outline" className="h-8 text-xs font-bold gap-1 rounded-xl">
                      <Eye className="w-3.5 h-3.5" /> View Details
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      <Dialog open={isProductModalOpen} onOpenChange={setIsProductModalOpen}>
        <DialogContent className="sm:max-w-[420px] rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              {editingProduct ? 'Edit Product' : 'Create New Product'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Enter the product name to manage its dynamic form.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="font-bold">Product Name *</Label>
              <Input
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Laptop, Smartphone, Solar Battery"
                className="rounded-xl text-xs h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="font-bold">Short Description (Optional)</Label>
              <Input
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="e.g. Assessment and recycling intake"
                className="rounded-xl text-xs h-10"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t">
            <Button variant="outline" onClick={() => setIsProductModalOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleSaveProduct} className="bg-primary text-primary-foreground font-bold rounded-xl">
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE PRODUCT CONFIRMATION */}
      <AlertDialog open={Boolean(deletingProductId)} onOpenChange={(open) => !open && setDeletingProductId(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold">Delete Product?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              This will delete this product and all its saved dynamic form fields.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeleteProduct} className="bg-destructive text-destructive-foreground font-bold rounded-xl">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* VIEW SUBMISSION DETAIL MODAL */}
      {viewingSubmission && (
        <Dialog open={Boolean(viewingSubmission)} onOpenChange={(open) => !open && setViewingSubmission(null)}>
          <DialogContent className="max-w-lg rounded-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader className="border-b pb-3">
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                Submission #{viewingSubmission.id}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {viewingSubmission.productName} • Submitted on {new Date(viewingSubmission.submittedAt).toLocaleString()}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="p-3 bg-muted/20 rounded-2xl space-y-1">
                <span className="text-[11px] text-muted-foreground block">Submitter Details:</span>
                <strong className="text-foreground block">{viewingSubmission.userDetails?.name || 'Anonymous'}</strong>
                <span className="text-muted-foreground block">{viewingSubmission.userDetails?.vendorName || 'Independent'}</span>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-[11px] text-muted-foreground uppercase tracking-wider block">
                  Captured Field Values:
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(viewingSubmission.values).map(([k, v]) => (
                    <div key={k} className="p-2.5 rounded-xl border bg-card flex justify-between items-center">
                      <span className="text-muted-foreground text-xs">{k}:</span>
                      <strong className="text-xs text-foreground font-mono">{String(v)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter className="pt-2 border-t">
              <Button variant="outline" onClick={() => setViewingSubmission(null)} className="rounded-xl">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
}
