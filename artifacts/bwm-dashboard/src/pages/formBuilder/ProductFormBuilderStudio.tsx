import { useState, useEffect } from 'react';
import { useLocation, useRoute } from 'wouter';
import { useProductFormStore } from '@/hooks/useProductFormStore';
import {
  FormField,
  FieldType,
  FieldOption,
  ConditionOperator,
} from '@/types/productFormBuilder';
import { FormPreviewModal } from '@/features/productForm/FormPreviewModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  ArrowLeft, ChevronRight, Eye, Save, Send, Plus, Trash2, Copy,
  ArrowUp, ArrowDown, Type, AlignLeft, Hash, DollarSign, Mail, Phone,
  Globe, Calendar, Clock, CalendarDays, ListOrdered, CheckSquare,
  ListChecks, ToggleLeft, FileUp, Image, Heading1, FileText,
  Minus, Sparkles, CheckCircle2, AlertCircle, Settings2, Sliders,
  HelpCircle, Check, Search, Layers, Radio
} from 'lucide-react';

// PALETTE ITEMS DEFINITION (20 TYPES)
interface PaletteItem {
  type: FieldType;
  label: string;
  category: 'Basic' | 'Selection' | 'Advanced' | 'Layout';
  icon: any;
  defaultLabel: string;
  defaultOptions?: FieldOption[];
}

const PALETTE_ITEMS: PaletteItem[] = [
  // Basic Text & Numbers
  { type: 'text', label: 'Single-line Text', category: 'Basic', icon: Type, defaultLabel: 'Short Text Field' },
  { type: 'textarea', label: 'Multi-line Textarea', category: 'Basic', icon: AlignLeft, defaultLabel: 'Detailed Description' },
  { type: 'number', label: 'Number Quantity', category: 'Basic', icon: Hash, defaultLabel: 'Quantity / Units' },
  { type: 'currency', label: 'Currency Amount', category: 'Basic', icon: DollarSign, defaultLabel: 'Valuation Rate (₹)' },
  { type: 'email', label: 'Email Address', category: 'Basic', icon: Mail, defaultLabel: 'Contact Email' },
  { type: 'phone', label: 'Phone Number', category: 'Basic', icon: Phone, defaultLabel: 'Contact Phone' },
  { type: 'url', label: 'Website URL', category: 'Basic', icon: Globe, defaultLabel: 'Documentation Link' },

  // Date & Time
  { type: 'date', label: 'Date Picker', category: 'Basic', icon: Calendar, defaultLabel: 'Manufacture Date' },
  { type: 'time', label: 'Time Picker', category: 'Basic', icon: Clock, defaultLabel: 'Inspection Time' },
  { type: 'datetime', label: 'Date & Time', category: 'Basic', icon: CalendarDays, defaultLabel: 'Audit Timestamp' },

  // Selection & Choices
  {
    type: 'dropdown',
    label: 'Dropdown Select',
    category: 'Selection',
    icon: ListOrdered,
    defaultLabel: 'Select Option',
    defaultOptions: [
      { id: 'opt_1', label: 'Option 1', value: 'option_1', valueModifier: 500 },
      { id: 'opt_2', label: 'Option 2', value: 'option_2', valueModifier: 0 },
    ],
  },
  {
    type: 'radio',
    label: 'Radio Cards',
    category: 'Selection',
    icon: Radio,
    defaultLabel: 'Single Choice',
    defaultOptions: [
      { id: 'opt_1', label: 'Grade A - Mint', value: 'grade_a', valueModifier: 1500 },
      { id: 'opt_2', label: 'Grade B - Functional', value: 'grade_b', valueModifier: 500 },
      { id: 'opt_3', label: 'Grade C - Scrap Only', value: 'grade_c', valueModifier: -500 },
    ],
  },
  { type: 'checkbox', label: 'Agreement Checkbox', category: 'Selection', icon: CheckSquare, defaultLabel: 'Terms & Conditions Acceptance' },
  {
    type: 'multiselect',
    label: 'Multiple Select',
    category: 'Selection',
    icon: ListChecks,
    defaultLabel: 'Included Accessories',
    defaultOptions: [
      { id: 'opt_1', label: 'Original Box', value: 'original_box', valueModifier: 200 },
      { id: 'opt_2', label: 'Power Adapter', value: 'power_adapter', valueModifier: 500 },
      { id: 'opt_3', label: 'Warranty Card', value: 'warranty_card', valueModifier: 300 },
    ],
  },
  { type: 'switch', label: 'Toggle / Switch', category: 'Selection', icon: ToggleLeft, defaultLabel: 'Power Adapter Included' },

  // Advanced & Upload
  { type: 'file', label: 'File Upload (PDF/Doc)', category: 'Advanced', icon: FileUp, defaultLabel: 'Inspection Reports' },
  { type: 'image', label: 'Image Upload (Photos)', category: 'Advanced', icon: Image, defaultLabel: 'Product Photos' },

  // Layout & Content
  { type: 'heading', label: 'Section Heading', category: 'Layout', icon: Heading1, defaultLabel: 'Hardware Diagnostics Section' },
  { type: 'paragraph', label: 'Description Text', category: 'Layout', icon: FileText, defaultLabel: 'Instructions: Please enter the exact battery cycle count and serial barcode.' },
  { type: 'divider', label: 'Section Divider', category: 'Layout', icon: Minus, defaultLabel: 'Section Divider' },
];

export function ProductFormBuilderStudio() {
  const [, params] = useRoute('/products/:productId/categories/:categoryId/builder');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { products, categories, forms, saveFormDraft, publishForm } = useProductFormStore();

  const productId = params?.productId;
  const categoryId = params?.categoryId;

  const product = products.find((p) => p.id === productId);
  const category = categories.find((c) => c.id === categoryId);
  const existingForm = forms.find((f) => f.categoryId === categoryId);

  // Form State
  const [formTitle, setFormTitle] = useState(existingForm?.title || `${category?.name || 'Category'} Intake Form`);
  const [formDescription, setFormDescription] = useState(existingForm?.description || `Dynamic assessment form for ${category?.name}`);
  const [fields, setFields] = useState<FormField[]>(existingForm?.fields || []);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(fields[0]?.id || null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Palette Filter State
  const [paletteSearch, setPaletteSearch] = useState('');
  const [paletteCategory, setPaletteCategory] = useState<'All' | 'Basic' | 'Selection' | 'Advanced' | 'Layout'>('All');

  // Preview Modal State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Inspector Tab
  const [inspectorTab, setInspectorTab] = useState<'general' | 'validation' | 'logic'>('general');

  useEffect(() => {
    if (existingForm) {
      setFormTitle(existingForm.title);
      setFormDescription(existingForm.description || '');
      setFields(existingForm.fields);
      if (existingForm.fields.length > 0 && !selectedFieldId) {
        setSelectedFieldId(existingForm.fields[0].id);
      }
    }
  }, [existingForm]);

  if (!product || !category) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-muted-foreground text-sm">Product or category not found.</p>
        <Button onClick={() => setLocation('/products')} className="gap-2 rounded-xl">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Button>
      </div>
    );
  }

  const selectedField = fields.find((f) => f.id === selectedFieldId) || null;

  // Add field from palette
  const handleAddField = (paletteItem: PaletteItem) => {
    const timestamp = Date.now().toString().slice(-4);
    const generatedKey = paletteItem.defaultLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') + `_${timestamp}`;

    const newField: FormField = {
      id: `fld_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      key: generatedKey,
      label: paletteItem.defaultLabel,
      type: paletteItem.type,
      placeholder: paletteItem.type === 'currency' ? '0.00' : 'Enter value...',
      helpText: '',
      required: !['heading', 'paragraph', 'divider'].includes(paletteItem.type),
      displayOrder: fields.length + 1,
      active: true,
      options: paletteItem.defaultOptions ? JSON.parse(JSON.stringify(paletteItem.defaultOptions)) : undefined,
      validation: paletteItem.type === 'currency' ? { currencySymbol: '₹', minValue: 0 } : undefined,
    };

    const updated = [...fields, newField];
    setFields(updated);
    setSelectedFieldId(newField.id);
    setHasUnsavedChanges(true);

    toast({
      title: 'Field Added',
      description: `Added "${newField.label}" to the canvas.`,
    });
  };

  // Duplicate Field
  const handleDuplicateField = (field: FormField) => {
    const timestamp = Date.now().toString().slice(-4);
    const duplicated: FormField = {
      ...JSON.parse(JSON.stringify(field)),
      id: `fld_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      key: `${field.key}_copy_${timestamp}`,
      label: `${field.label} (Copy)`,
      displayOrder: fields.length + 1,
    };

    setFields([...fields, duplicated]);
    setSelectedFieldId(duplicated.id);
    setHasUnsavedChanges(true);
    toast({ title: 'Field Duplicated', description: `Created copy of "${field.label}".` });
  };

  // Delete Field
  const handleDeleteField = (fieldId: string) => {
    const updated = fields.filter((f) => f.id !== fieldId);
    setFields(updated);
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(updated[0]?.id || null);
    }
    setHasUnsavedChanges(true);
    toast({ title: 'Field Removed', description: 'Deleted field from form.' });
  };

  // Move Field Up/Down
  const handleMoveField = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= fields.length) return;

    const copy = [...fields];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);

    // Update display orders
    const reordered = copy.map((f, idx) => ({ ...f, displayOrder: idx + 1 }));
    setFields(reordered);
    setHasUnsavedChanges(true);
  };

  // Update selected field properties
  const handleUpdateSelectedField = (updates: Partial<FormField>) => {
    if (!selectedFieldId) return;
    setFields((prev) =>
      prev.map((f) => (f.id === selectedFieldId ? { ...f, ...updates } : f))
    );
    setHasUnsavedChanges(true);
  };

  // Save Draft Handler
  const handleSaveDraft = () => {
    saveFormDraft(category.id, fields, formTitle, formDescription);
    setHasUnsavedChanges(false);
    toast({
      title: 'Draft Saved',
      description: 'Saved current form structure as draft.',
    });
  };

  // Publish Form Handler
  const handlePublish = () => {
    if (fields.length === 0) {
      toast({ title: 'Cannot Publish', description: 'Form must have at least one field before publishing.', variant: 'destructive' });
      return;
    }

    const published = publishForm(category.id, fields, formTitle, formDescription);
    setHasUnsavedChanges(false);
    toast({
      title: 'Form Published Successfully!',
      description: `Published version ${published.version} for ${category.name}.`,
    });
  };

  // Filter palette items
  const filteredPalette = PALETTE_ITEMS.filter((item) => {
    const matchesSearch = item.label.toLowerCase().includes(paletteSearch.toLowerCase());
    const matchesCat = paletteCategory === 'All' || item.category === paletteCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-4 flex flex-col min-h-[calc(100vh-5rem)] pb-12">
      
      {/* Top Header & Breadcrumb Bar */}
      <div className="bg-card border rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-1 z-20">
        <div className="flex items-center gap-2 text-xs font-semibold overflow-x-auto whitespace-nowrap">
          <button
            onClick={() => setLocation('/products')}
            className="text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Products</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
          <button
            onClick={() => setLocation(`/products/${product.id}`)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            {product.name}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
          <span className="font-bold text-foreground flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary" />
            {category.name} Form Studio
          </span>

          <Badge
            variant="outline"
            className={cn(
              'text-[10px] font-bold uppercase ml-2 px-2 py-0.5 rounded-full border',
              existingForm?.status === 'published'
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
            )}
          >
            {existingForm ? `${existingForm.status} (v${existingForm.version})` : 'New Draft (v1)'}
          </Badge>

          {hasUnsavedChanges && (
            <Badge variant="outline" className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-300">
              ● Unsaved Changes
            </Badge>
          )}
        </div>

        {/* Top Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsPreviewOpen(true)}
            className="h-9 text-xs font-semibold gap-1.5 rounded-xl border-border hover:bg-muted"
          >
            <Eye className="w-3.5 h-3.5 text-primary" /> Live Preview
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleSaveDraft}
            className="h-9 text-xs font-bold gap-1.5 rounded-xl border-border"
          >
            <Save className="w-3.5 h-3.5" /> Save Draft
          </Button>

          <Button
            size="sm"
            onClick={handlePublish}
            className="h-9 text-xs font-bold gap-1.5 rounded-xl bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            <Send className="w-3.5 h-3.5" /> Publish Form
          </Button>
        </div>
      </div>

      {/* 3-PANEL FORM BUILDER CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-start">
        
        {/* ========================================================
            PANEL 1: AVAILABLE FIELD TYPES PALETTE (3 Columns)
            ======================================================== */}
        <div className="lg:col-span-3 bg-card border rounded-3xl p-4 shadow-xs space-y-4 sticky top-20 max-h-[calc(100vh-7.5rem)] overflow-y-auto">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primary" /> Field Palette (20)
              </h3>
              <span className="text-[10px] text-muted-foreground font-mono">Click to Add</span>
            </div>
            <p className="text-[11px] text-muted-foreground">Select input components to place on form.</p>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <Input
              placeholder="Search components..."
              value={paletteSearch}
              onChange={(e) => setPaletteSearch(e.target.value)}
              className="h-8 pl-8 text-xs rounded-xl bg-muted/40 border-none"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px]">
            {(['All', 'Basic', 'Selection', 'Advanced', 'Layout'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setPaletteCategory(cat)}
                className={cn(
                  'px-2.5 py-1 rounded-lg font-bold transition-all whitespace-nowrap',
                  paletteCategory === cat
                    ? 'bg-primary text-primary-foreground shadow-2xs'
                    : 'bg-muted/60 text-muted-foreground hover:text-foreground'
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Component Buttons Grid */}
          <div className="grid grid-cols-1 gap-1.5 pt-1">
            {filteredPalette.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.type}
                  onClick={() => handleAddField(item)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-border/60 hover:border-primary/50 hover:bg-primary/5 transition-all text-left group shadow-2xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-muted group-hover:bg-primary/15 group-hover:text-primary transition-colors flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                        {item.label}
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono">
                        {item.type}
                      </div>
                    </div>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================
            PANEL 2: FORM CANVAS (5 Columns)
            ======================================================== */}
        <div className="lg:col-span-5 bg-card border rounded-3xl p-5 shadow-xs space-y-4 min-h-[550px]">
          
          {/* Canvas Header & Meta */}
          <div className="space-y-3 pb-3 border-b">
            <div className="space-y-1">
              <Label className="text-[11px] font-bold uppercase text-muted-foreground tracking-wider">Form Title</Label>
              <Input
                value={formTitle}
                onChange={(e) => {
                  setFormTitle(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="font-extrabold text-sm h-10 rounded-xl bg-background"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] font-bold uppercase text-muted-foreground tracking-wider">Form Subtitle / Instructions</Label>
              <Input
                value={formDescription}
                onChange={(e) => {
                  setFormDescription(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="text-xs h-8 rounded-xl bg-background text-muted-foreground"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-bold text-foreground flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-primary" />
                Canvas Fields ({fields.length})
              </span>
              <span className="text-[11px] text-muted-foreground font-mono">Click card to configure</span>
            </div>
          </div>

          {/* Fields List on Canvas */}
          <div className="space-y-2.5">
            {fields.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground border-2 border-dashed rounded-3xl space-y-3 bg-muted/10">
                <Sparkles className="w-10 h-10 mx-auto text-muted-foreground/40" />
                <p className="text-xs font-semibold">Your form canvas is empty.</p>
                <p className="text-[11px] text-muted-foreground max-w-xs mx-auto">
                  Click any input type from the left palette to start building your dynamic form.
                </p>
              </div>
            ) : (
              fields.map((field, idx) => {
                const isSelected = selectedFieldId === field.id;
                const paletteDef = PALETTE_ITEMS.find((p) => p.type === field.type);
                const Icon = paletteDef?.icon || Type;

                return (
                  <div
                    key={field.id}
                    onClick={() => setSelectedFieldId(field.id)}
                    className={cn(
                      'p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 relative group shadow-2xs',
                      isSelected
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/40 shadow-xs'
                        : 'border-border/60 hover:border-primary/40 bg-card hover:bg-muted/10'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className={cn(
                          'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                          isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                        )}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>

                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-xs text-foreground truncate">
                              {field.label}
                            </span>
                            {field.required && (
                              <Badge variant="outline" className="text-[9px] text-rose-600 bg-rose-50 dark:bg-rose-950/20 border-rose-200 px-1 py-0 font-bold">
                                Required
                              </Badge>
                            )}
                            {field.condition && (
                              <Badge variant="outline" className="text-[9px] text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-200 px-1 py-0 font-bold">
                                Conditional
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
                            <span>key: <strong className="text-foreground">{field.key}</strong></span>
                            <span>•</span>
                            <span>{field.type}</span>
                            {field.options && <span>• {field.options.length} options</span>}
                          </div>
                        </div>
                      </div>

                      {/* Field Action Buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveField(idx, 'up');
                          }}
                          disabled={idx === 0}
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveField(idx, 'down');
                          }}
                          disabled={idx === fields.length - 1}
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateField(field);
                          }}
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                          title="Duplicate Field"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteField(field.id);
                          }}
                          className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10"
                          title="Delete Field"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Quick Options Preview Tag for choice fields */}
                    {field.options && field.options.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        {field.options.slice(0, 3).map((opt) => (
                          <span key={opt.id || opt.value} className="text-[9px] px-1.5 py-0.5 rounded bg-muted font-mono flex items-center gap-1">
                            {opt.label}
                            {opt.valueModifier ? (
                              <strong className={opt.valueModifier > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                {opt.valueModifier > 0 ? `+₹${opt.valueModifier}` : `-₹${Math.abs(opt.valueModifier)}`}
                              </strong>
                            ) : null}
                          </span>
                        ))}
                        {field.options.length > 3 && (
                          <span className="text-[9px] text-muted-foreground">+{field.options.length - 3} more</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ========================================================
            PANEL 3: SELECTED FIELD SETTINGS INSPECTOR (4 Columns)
            ======================================================== */}
        <div className="lg:col-span-4 bg-card border rounded-3xl p-5 shadow-xs space-y-4 sticky top-20 max-h-[calc(100vh-7.5rem)] overflow-y-auto">
          
          <div className="flex items-center justify-between pb-2 border-b">
            <div>
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <Settings2 className="w-4 h-4 text-primary" /> Field Inspector
              </h3>
              <span className="text-[10px] text-muted-foreground">
                {selectedField ? `Configuring ${selectedField.type}` : 'No field selected'}
              </span>
            </div>
            {selectedField && (
              <Badge variant="outline" className="font-mono text-[9px] uppercase">
                {selectedField.type}
              </Badge>
            )}
          </div>

          {!selectedField ? (
            <div className="p-8 text-center text-muted-foreground text-xs border border-dashed rounded-2xl">
              Select a field from the canvas to edit its properties, validation constraints, and conditional logic.
            </div>
          ) : (
            <Tabs value={inspectorTab} onValueChange={(val: any) => setInspectorTab(val)} className="w-full space-y-4">
              <TabsList className="grid grid-cols-3 bg-muted/60 p-1 rounded-xl h-9">
                <TabsTrigger value="general" className="text-[11px] font-bold rounded-lg data-[state=active]:bg-background">
                  General
                </TabsTrigger>
                <TabsTrigger value="validation" className="text-[11px] font-bold rounded-lg data-[state=active]:bg-background">
                  Validation
                </TabsTrigger>
                <TabsTrigger value="logic" className="text-[11px] font-bold rounded-lg data-[state=active]:bg-background">
                  Logic
                </TabsTrigger>
              </TabsList>

              {/* TAB 1: GENERAL PROPERTIES */}
              <TabsContent value="general" className="space-y-3.5 mt-0 outline-none text-xs">
                <div className="space-y-1.5">
                  <Label className="font-bold">Field Display Label *</Label>
                  <Input
                    value={selectedField.label}
                    onChange={(e) => handleUpdateSelectedField({ label: e.target.value })}
                    className="rounded-xl text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold">Internal Field Key (Slug)</Label>
                  <Input
                    value={selectedField.key}
                    onChange={(e) => handleUpdateSelectedField({ key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                    className="rounded-xl text-xs h-9 font-mono bg-muted/30"
                  />
                  <p className="text-[10px] text-muted-foreground">Unique identifier used for conditional logic and API submission keys.</p>
                </div>

                {!['heading', 'paragraph', 'divider'].includes(selectedField.type) && (
                  <>
                    <div className="space-y-1.5">
                      <Label className="font-bold">Placeholder Text</Label>
                      <Input
                        value={selectedField.placeholder || ''}
                        onChange={(e) => handleUpdateSelectedField({ placeholder: e.target.value })}
                        className="rounded-xl text-xs h-9"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="font-bold">Help Text / Subtitle Tooltip</Label>
                      <Input
                        value={selectedField.helpText || ''}
                        onChange={(e) => handleUpdateSelectedField({ helpText: e.target.value })}
                        className="rounded-xl text-xs h-9"
                      />
                    </div>
                  </>
                )}

                {/* Toggles */}
                <div className="space-y-2 pt-2 border-t">
                  <div className="flex items-center justify-between p-2.5 rounded-xl border bg-muted/10">
                    <div>
                      <Label className="text-xs font-semibold">Required Field</Label>
                      <p className="text-[10px] text-muted-foreground">User cannot submit form without this.</p>
                    </div>
                    <Switch
                      checked={selectedField.required}
                      onCheckedChange={(checked) => handleUpdateSelectedField({ required: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl border bg-muted/10">
                    <div>
                      <Label className="text-xs font-semibold">Read Only</Label>
                      <p className="text-[10px] text-muted-foreground">Display value without allowing user edit.</p>
                    </div>
                    <Switch
                      checked={Boolean(selectedField.readOnly)}
                      onCheckedChange={(checked) => handleUpdateSelectedField({ readOnly: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl border bg-muted/10">
                    <div>
                      <Label className="text-xs font-semibold">Active in Form</Label>
                      <p className="text-[10px] text-muted-foreground">Temporarily toggle visibility without deleting.</p>
                    </div>
                    <Switch
                      checked={selectedField.active}
                      onCheckedChange={(checked) => handleUpdateSelectedField({ active: checked })}
                    />
                  </div>
                </div>
              </TabsContent>

              {/* TAB 2: VALIDATION & OPTIONS */}
              <TabsContent value="validation" className="space-y-3.5 mt-0 outline-none text-xs">
                
                {/* Text Validations */}
                {['text', 'textarea', 'email', 'phone', 'url'].includes(selectedField.type) && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Min Length</Label>
                      <Input
                        type="number"
                        value={selectedField.validation?.minLength || ''}
                        onChange={(e) => handleUpdateSelectedField({
                          validation: { ...selectedField.validation, minLength: Number(e.target.value) || undefined }
                        })}
                        placeholder="0"
                        className="rounded-xl text-xs h-9 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Max Length</Label>
                      <Input
                        type="number"
                        value={selectedField.validation?.maxLength || ''}
                        onChange={(e) => handleUpdateSelectedField({
                          validation: { ...selectedField.validation, maxLength: Number(e.target.value) || undefined }
                        })}
                        placeholder="255"
                        className="rounded-xl text-xs h-9 font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* Number & Currency Validations */}
                {['number', 'currency'].includes(selectedField.type) && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] font-bold">Min Allowed Value</Label>
                        <Input
                          type="number"
                          value={selectedField.validation?.minValue ?? ''}
                          onChange={(e) => handleUpdateSelectedField({
                            validation: { ...selectedField.validation, minValue: e.target.value === '' ? undefined : Number(e.target.value) }
                          })}
                          placeholder="0"
                          className="rounded-xl text-xs h-9 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] font-bold">Max Allowed Value</Label>
                        <Input
                          type="number"
                          value={selectedField.validation?.maxValue ?? ''}
                          onChange={(e) => handleUpdateSelectedField({
                            validation: { ...selectedField.validation, maxValue: e.target.value === '' ? undefined : Number(e.target.value) }
                          })}
                          placeholder="1000000"
                          className="rounded-xl text-xs h-9 font-mono"
                        />
                      </div>
                    </div>

                    {selectedField.type === 'currency' && (
                      <div className="space-y-1">
                        <Label className="text-[11px] font-bold">Currency Symbol</Label>
                        <Input
                          value={selectedField.validation?.currencySymbol || '₹'}
                          onChange={(e) => handleUpdateSelectedField({
                            validation: { ...selectedField.validation, currencySymbol: e.target.value }
                          })}
                          className="rounded-xl text-xs h-9 font-bold font-mono"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* File / Image Upload Constraints */}
                {['file', 'image'].includes(selectedField.type) && (
                  <div className="space-y-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Max File Size (MB)</Label>
                      <Input
                        type="number"
                        value={selectedField.validation?.maxFileSizeMB || 10}
                        onChange={(e) => handleUpdateSelectedField({
                          validation: { ...selectedField.validation, maxFileSizeMB: Number(e.target.value) }
                        })}
                        className="rounded-xl text-xs h-9 font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* OPTIONS MANAGER FOR CHOICE FIELDS */}
                {['dropdown', 'radio', 'multiselect'].includes(selectedField.type) && (
                  <div className="space-y-2.5 pt-2 border-t">
                    <div className="flex items-center justify-between">
                      <Label className="font-bold text-xs">Options & Price Modifiers (₹)</Label>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const currentOpts = selectedField.options || [];
                          const nextNum = currentOpts.length + 1;
                          const newOpt: FieldOption = {
                            id: `opt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
                            label: `Option ${nextNum}`,
                            value: `option_${nextNum}`,
                            valueModifier: 0,
                          };
                          handleUpdateSelectedField({ options: [...currentOpts, newOpt] });
                        }}
                        className="h-7 text-[10px] font-bold gap-1 rounded-lg"
                      >
                        <Plus className="w-3 h-3" /> Add Choice
                      </Button>
                    </div>

                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {selectedField.options?.map((opt, optIdx) => (
                        <div key={opt.id || optIdx} className="flex items-center gap-1.5 p-2 rounded-xl border bg-muted/10">
                          <Input
                            value={opt.label}
                            onChange={(e) => {
                              const updated = [...(selectedField.options || [])];
                              updated[optIdx] = {
                                ...updated[optIdx],
                                label: e.target.value,
                                value: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
                              };
                              handleUpdateSelectedField({ options: updated });
                            }}
                            placeholder="Option Label"
                            className="text-xs h-8 flex-1 rounded-lg bg-background"
                          />
                          <Input
                            type="number"
                            value={opt.valueModifier || 0}
                            onChange={(e) => {
                              const updated = [...(selectedField.options || [])];
                              updated[optIdx] = {
                                ...updated[optIdx],
                                valueModifier: Number(e.target.value),
                              };
                              handleUpdateSelectedField({ options: updated });
                            }}
                            placeholder="± ₹"
                            className="text-xs h-8 w-20 font-mono rounded-lg bg-background"
                            title="Price Modifier (₹)"
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              const updated = selectedField.options?.filter((_, i) => i !== optIdx);
                              handleUpdateSelectedField({ options: updated });
                            }}
                            className="h-8 w-8 p-0 text-destructive rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 pt-2 border-t">
                  <Label className="font-bold">Custom Error Message</Label>
                  <Input
                    value={selectedField.validation?.customErrorMessage || ''}
                    onChange={(e) => handleUpdateSelectedField({
                      validation: { ...selectedField.validation, customErrorMessage: e.target.value }
                    })}
                    placeholder="e.g. Please provide a valid diagnostic serial"
                    className="rounded-xl text-xs h-9"
                  />
                </div>
              </TabsContent>

              {/* TAB 3: CONDITIONAL VISIBILITY LOGIC */}
              <TabsContent value="logic" className="space-y-3.5 mt-0 outline-none text-xs">
                <div className="p-3 rounded-2xl border bg-amber-500/10 border-amber-500/20 space-y-1">
                  <h4 className="font-bold text-xs text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-amber-600" /> Conditional Display Rule
                  </h4>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Show or hide this field based on user input from another field in this form.
                  </p>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl border bg-muted/10">
                  <span className="font-bold text-xs">Enable Rule</span>
                  <Switch
                    checked={Boolean(selectedField.condition)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        const otherField = fields.find((f) => f.id !== selectedField.id && ['switch', 'radio', 'dropdown', 'text'].includes(f.type));
                        handleUpdateSelectedField({
                          condition: {
                            fieldKey: otherField?.key || '',
                            operator: 'equals',
                            value: otherField?.type === 'switch' ? true : (otherField?.options?.[0]?.value || ''),
                          },
                        });
                      } else {
                        handleUpdateSelectedField({ condition: undefined });
                      }
                    }}
                  />
                </div>

                {selectedField.condition && (
                  <div className="space-y-3 p-3 rounded-2xl border bg-card shadow-2xs">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Show this field IF</Label>
                      <Select
                        value={selectedField.condition.fieldKey}
                        onValueChange={(val) => {
                          const target = fields.find((f) => f.key === val);
                          handleUpdateSelectedField({
                            condition: {
                              ...selectedField.condition!,
                              fieldKey: val,
                              value: target?.type === 'switch' ? true : (target?.options?.[0]?.value || ''),
                            },
                          });
                        }}
                      >
                        <SelectTrigger className="rounded-xl text-xs h-9 bg-background">
                          <SelectValue placeholder="Select parent field..." />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {fields
                            .filter((f) => f.id !== selectedField.id && !['heading', 'paragraph', 'divider'].includes(f.type))
                            .map((f) => (
                              <SelectItem key={f.id} value={f.key}>
                                {f.label} ({f.key})
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Condition Operator</Label>
                      <Select
                        value={selectedField.condition.operator}
                        onValueChange={(val: ConditionOperator) => handleUpdateSelectedField({
                          condition: { ...selectedField.condition!, operator: val }
                        })}
                      >
                        <SelectTrigger className="rounded-xl text-xs h-9 bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="equals">Equals (==)</SelectItem>
                          <SelectItem value="not_equals">Does Not Equal (!=)</SelectItem>
                          <SelectItem value="contains">Contains Text</SelectItem>
                          <SelectItem value="is_empty">Is Empty</SelectItem>
                          <SelectItem value="is_not_empty">Is Not Empty</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {!['is_empty', 'is_not_empty'].includes(selectedField.condition.operator) && (
                      <div className="space-y-1">
                        <Label className="text-[11px] font-bold">Expected Target Value</Label>
                        <Input
                          value={String(selectedField.condition.value ?? '')}
                          onChange={(e) => handleUpdateSelectedField({
                            condition: { ...selectedField.condition!, value: e.target.value }
                          })}
                          placeholder="e.g. true, yes, option_1"
                          className="rounded-xl text-xs h-9"
                        />
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>

      </div>

      {/* Interactive Form Preview Modal */}
      <FormPreviewModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        formTitle={formTitle}
        formDescription={formDescription}
        fields={fields}
        productName={product.name}
        categoryName={category.name}
      />

    </div>
  );
}
