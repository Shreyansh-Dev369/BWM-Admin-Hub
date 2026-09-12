import { useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { useProductFormStore } from '@/hooks/useProductFormStore';
import { ProductCategory, ProductStatus, FormField, FieldType, FieldOption } from '@/types/productFormBuilder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Plus, Edit3, Trash2, ArrowLeft, Layers, FileEdit,
  PlayCircle, FolderTree, CheckCircle2, ChevronRight,
  Eye, Check, ArrowUp, ArrowDown, Type, Hash, DollarSign,
  Radio, ListOrdered, ToggleLeft, Image, FileUp, AlignLeft,
  Sparkles, Sliders
} from 'lucide-react';

const FIELD_TYPE_OPTIONS: { type: FieldType; label: string; icon: any }[] = [
  { type: 'text', label: 'Single-line Text', icon: Type },
  { type: 'textarea', label: 'Multi-line Textarea', icon: AlignLeft },
  { type: 'number', label: 'Number Quantity', icon: Hash },
  { type: 'currency', label: 'Currency Amount (₹)', icon: DollarSign },
  { type: 'dropdown', label: 'Dropdown Select', icon: ListOrdered },
  { type: 'radio', label: 'Radio Choice Cards', icon: Radio },
  { type: 'switch', label: 'Toggle / Switch', icon: ToggleLeft },
  { type: 'image', label: 'Image Upload (Photos)', icon: Image },
  { type: 'file', label: 'File Upload (PDF/Doc)', icon: FileUp },
];

export function ProductBuilderPage() {
  const [, params] = useRoute('/products/:productId');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const {
    products,
    categories,
    forms,
    addCategory,
    updateCategory,
    deleteCategory,
    publishForm,
    saveFormDraft,
  } = useProductFormStore();

  const productId = params?.productId;
  const product = products.find((p) => p.id === productId);

  // Category & Fields Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDescription, setCatDescription] = useState('');
  const [catStatus, setCatStatus] = useState<ProductStatus>('active');

  // Dynamic Fields inside Category Modal
  const [modalFields, setModalFields] = useState<FormField[]>([]);

  // Delete Alert Modal
  const [deletingCatId, setDeletingCatId] = useState<string | null>(null);

  if (!product) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-muted-foreground text-sm">Product not found.</p>
        <Button onClick={() => setLocation('/products')} className="gap-2 rounded-xl">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Button>
      </div>
    );
  }

  const productCategories = categories.filter((c) => c.productId === product.id);

  // Open Create Category Modal
  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCatName('');
    setCatSlug('');
    setCatDescription('');
    setCatStatus('active');
    setModalFields([
      {
        id: `fld_${Date.now()}_1`,
        key: 'brand_manufacturer',
        label: 'Brand / Manufacturer',
        type: 'dropdown',
        placeholder: 'Select brand...',
        required: true,
        displayOrder: 1,
        active: true,
        options: [
          { id: 'opt_1', label: 'Premium Tier (Apple / Dell / HP)', value: 'tier_premium', valueModifier: 5000 },
          { id: 'opt_2', label: 'Standard Commercial Grade', value: 'tier_standard', valueModifier: 2000 },
          { id: 'opt_3', label: 'Recycled Scrap Only', value: 'tier_scrap', valueModifier: 0 },
        ],
      },
      {
        id: `fld_${Date.now()}_2`,
        key: 'working_condition',
        label: 'Physical & Working Condition',
        type: 'radio',
        required: true,
        displayOrder: 2,
        active: true,
        options: [
          { id: 'opt_c1', label: 'Grade A - Mint', value: 'grade_a', valueModifier: 2500 },
          { id: 'opt_c2', label: 'Grade B - Functional Wear', value: 'grade_b', valueModifier: 1000 },
          { id: 'opt_c3', label: 'Grade C - Defective / Salvage', value: 'grade_c', valueModifier: -500 },
        ],
      },
      {
        id: `fld_${Date.now()}_3`,
        key: 'estimated_rate',
        label: 'Base Valuation Rate (₹)',
        type: 'currency',
        placeholder: '25000',
        defaultValue: 25000,
        required: true,
        displayOrder: 3,
        active: true,
        validation: { currencySymbol: '₹', minValue: 0 },
      },
    ]);
    setIsModalOpen(true);
  };

  // Open Edit Category Modal with existing fields loaded
  const handleOpenEditCategory = (cat: ProductCategory) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDescription(cat.description || '');
    setCatStatus(cat.status);

    const existingForm = forms.find((f) => f.categoryId === cat.id);
    if (existingForm && existingForm.fields.length > 0) {
      setModalFields(JSON.parse(JSON.stringify(existingForm.fields)));
    } else {
      setModalFields([
        {
          id: `fld_${Date.now()}_1`,
          key: 'item_specification',
          label: 'Specification & Grade',
          type: 'text',
          placeholder: 'Enter grade or spec...',
          required: true,
          displayOrder: 1,
          active: true,
        },
      ]);
    }
    setIsModalOpen(true);
  };

  const handleNameChange = (name: string) => {
    setCatName(name);
    if (!editingCategory) {
      const generatedSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      setCatSlug(generatedSlug);
    }
  };

  // Field Management inside Modal
  const handleAddModalField = () => {
    const timestamp = Date.now().toString().slice(-4);
    const newField: FormField = {
      id: `fld_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      key: `field_${modalFields.length + 1}_${timestamp}`,
      label: `Field ${modalFields.length + 1}`,
      type: 'text',
      placeholder: 'Enter value...',
      required: true,
      displayOrder: modalFields.length + 1,
      active: true,
    };
    setModalFields([...modalFields, newField]);
  };

  const handleUpdateModalField = (index: number, updates: Partial<FormField>) => {
    const copy = [...modalFields];
    copy[index] = { ...copy[index], ...updates };
    setModalFields(copy);
  };

  const handleDeleteModalField = (index: number) => {
    setModalFields(modalFields.filter((_, i) => i !== index));
  };

  const handleMoveModalField = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= modalFields.length) return;
    const copy = [...modalFields];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    setModalFields(copy.map((f, i) => ({ ...f, displayOrder: i + 1 })));
  };

  // Add Option to Choice Field inside modal
  const handleAddOptionToField = (fieldIndex: number) => {
    const field = modalFields[fieldIndex];
    const currentOptions = field.options || [];
    const optNum = currentOptions.length + 1;
    const newOpt: FieldOption = {
      id: `opt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      label: `Option ${optNum}`,
      value: `option_${optNum}`,
      valueModifier: 0,
    };
    handleUpdateModalField(fieldIndex, { options: [...currentOptions, newOpt] });
  };

  const handleUpdateOption = (fieldIndex: number, optIndex: number, updates: Partial<FieldOption>) => {
    const field = modalFields[fieldIndex];
    const opts = [...(field.options || [])];
    opts[optIndex] = { ...opts[optIndex], ...updates };
    handleUpdateModalField(fieldIndex, { options: opts });
  };

  const handleDeleteOption = (fieldIndex: number, optIndex: number) => {
    const field = modalFields[fieldIndex];
    const opts = (field.options || []).filter((_, i) => i !== optIndex);
    handleUpdateModalField(fieldIndex, { options: opts });
  };

  // Save Category AND Publish Form
  const handleSaveCategoryAndForm = () => {
    if (!catName.trim()) {
      toast({ title: 'Validation Error', description: 'Category name is required.', variant: 'destructive' });
      return;
    }

    let savedCatId = editingCategory?.id;

    if (editingCategory) {
      updateCategory(editingCategory.id, {
        name: catName.trim(),
        slug: catSlug.trim(),
        parentId: null,
        description: catDescription.trim(),
        status: catStatus,
      });
      savedCatId = editingCategory.id;
    } else {
      const newCat = addCategory({
        productId: product.id,
        name: catName.trim(),
        slug: catSlug.trim(),
        parentId: null,
        description: catDescription.trim(),
        status: catStatus,
      });
      savedCatId = newCat.id;
    }

    // Save & Publish Form fields directly
    if (savedCatId) {
      publishForm(
        savedCatId,
        modalFields,
        `${catName.trim()} Intake & Assessment Form`,
        `Custom dynamic evaluation form for ${catName.trim()}`
      );
    }

    toast({
      title: editingCategory ? 'Category & Form Updated' : 'Category & Form Created',
      description: `Saved "${catName}" with ${modalFields.length} configured fields.`,
    });

    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (deletingCatId) {
      deleteCategory(deletingCatId);
      setDeletingCatId(null);
      toast({ title: 'Category Deleted', description: 'Category and attached form schema removed.' });
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Breadcrumb & Actions Bar */}
      <div className="bg-card border rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold overflow-x-auto whitespace-nowrap">
          <button
            onClick={() => setLocation('/products')}
            className="text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Products</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
          <span className="font-bold text-foreground text-sm flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary" />
            {product.name}
          </span>
          <Badge variant="outline" className="text-[10px] uppercase font-mono ml-2">
            {product.code || product.slug}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleOpenAddCategory}
            className="gap-1.5 text-xs font-bold rounded-xl bg-primary text-primary-foreground shadow-xs h-9 px-4 hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" /> Add Category & Fields
          </Button>
        </div>
      </div>

      {/* Product Summary Header Card */}
      <div className="bg-gradient-to-r from-primary/10 via-card to-card border rounded-3xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <img
            src={product.image || 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80'}
            alt={product.name}
            className="w-16 h-16 rounded-2xl object-cover border shrink-0 shadow-xs"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary/20 text-primary">
                Product Architect
              </span>
              <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                {product.status}
              </Badge>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-foreground">
              {product.name} Categories & Dynamic Fields
            </h2>
            <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
              Create categories under {product.name} and add unlimited custom intake fields with instant pricing and validation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="p-3 bg-card border rounded-2xl text-center min-w-[100px] shadow-2xs">
            <div className="text-xl font-black text-foreground">{productCategories.length}</div>
            <div className="text-[10px] text-muted-foreground font-semibold uppercase">Categories</div>
          </div>
          <div className="p-3 bg-card border rounded-2xl text-center min-w-[100px] shadow-2xs">
            <div className="text-xl font-black text-primary">
              {forms.filter((f) => f.productId === product.id && f.status === 'published').length}
            </div>
            <div className="text-[10px] text-muted-foreground font-semibold uppercase">Live Forms</div>
          </div>
        </div>
      </div>

      {/* Categories & Fields List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-primary" />
              Configured Categories ({productCategories.length})
            </h3>
            <p className="text-xs text-muted-foreground">
              Click "Edit & Manage Fields" to add as many custom fields as you want.
            </p>
          </div>
        </div>

        {productCategories.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground border border-dashed rounded-3xl space-y-3 bg-card">
            <Layers className="w-10 h-10 mx-auto text-muted-foreground/50" />
            <p className="text-sm font-semibold">No categories created under {product.name} yet.</p>
            <Button size="sm" onClick={handleOpenAddCategory} className="gap-1.5 font-bold rounded-xl">
              <Plus className="w-4 h-4" /> Add First Category
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {productCategories.map((cat) => {
              const form = forms.find((f) => f.categoryId === cat.id);
              const fieldCount = form?.fields?.length || 0;

              return (
                <Card key={cat.id} className="border rounded-3xl bg-card transition-all shadow-2xs hover:border-primary/40">
                  <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    
                    {/* Left details */}
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h4 className="font-extrabold text-base text-foreground">
                          {cat.name}
                        </h4>
                        <Badge variant="outline" className="font-mono text-[9px] px-2 py-0.5">
                          {cat.slug}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border',
                            cat.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {cat.status}
                        </Badge>
                        {form?.status === 'published' && (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Live Form (v{form.version})
                          </span>
                        )}
                      </div>

                      {cat.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {cat.description}
                        </p>
                      )}

                      {/* Display configured fields chips */}
                      <div className="space-y-1 pt-1">
                        <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                          Form Fields ({fieldCount}):
                        </span>
                        {fieldCount === 0 ? (
                          <span className="text-xs text-muted-foreground italic">No fields configured yet.</span>
                        ) : (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {form?.fields.slice(0, 7).map((f) => (
                              <span key={f.id} className="text-[10px] font-medium bg-muted/60 border px-2 py-0.5 rounded-lg flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                                {f.label}
                                {f.required && <span className="text-rose-500 font-bold">*</span>}
                              </span>
                            ))}
                            {fieldCount > 7 && (
                              <span className="text-[10px] text-muted-foreground font-semibold px-1">
                                +{fieldCount - 7} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 shrink-0 flex-wrap self-end md:self-auto">
                      <Button
                        size="sm"
                        onClick={() => handleOpenEditCategory(cat)}
                        className="h-9 text-xs font-bold rounded-xl gap-1.5 bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add / Edit Fields
                      </Button>

                      {form && form.status === 'published' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setLocation(`/products/${product.id}/categories/${cat.id}/form`)}
                          className="h-9 text-xs font-semibold rounded-xl gap-1.5 text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-500/20 dark:hover:bg-emerald-500/10"
                          title="Test Dynamic Form Fill"
                        >
                          <PlayCircle className="w-3.5 h-3.5" /> Test Fill
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setLocation(`/products/${product.id}/categories/${cat.id}/builder`)}
                        className="h-9 text-xs font-semibold rounded-xl gap-1.5 border-border"
                        title="Open Advanced 3-Panel Visual Studio"
                      >
                        <Sliders className="w-3.5 h-3.5 text-primary" /> Visual Studio
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeletingCatId(cat.id)}
                        className="h-9 w-9 p-0 rounded-xl text-destructive hover:bg-destructive/10"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================
          ADD / EDIT CATEGORY & DYNAMIC FIELDS UNIFIED MODAL
          ======================================================== */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 space-y-5">
          
          <DialogHeader className="border-b pb-3 space-y-1">
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-primary" />
              {editingCategory ? `Edit Category & Form: ${catName}` : `Add New Category under ${product.name}`}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Configure category details and add as many custom form fields as you need.
            </DialogDescription>
          </DialogHeader>

          {/* SECTION 1: CATEGORY INFO */}
          <div className="space-y-3.5 p-4 bg-muted/20 border rounded-2xl text-xs">
            <div className="font-bold text-foreground text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> 1. Category Information
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="font-bold text-[11px]">Category Name *</Label>
                <Input
                  value={catName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Gaming Laptop, Business Laptop, Industrial Battery"
                  className="rounded-xl text-xs h-9 bg-background"
                />
              </div>

              <div className="space-y-1">
                <Label className="font-bold text-[11px]">URL Slug (Auto)</Label>
                <Input
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="e.g. gaming-laptop"
                  className="rounded-xl text-xs h-9 font-mono bg-background"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <Label className="font-bold text-[11px]">Description (Optional)</Label>
                <Input
                  value={catDescription}
                  onChange={(e) => setCatDescription(e.target.value)}
                  placeholder="e.g. High-performance gaming rigs with discrete RTX graphics"
                  className="rounded-xl text-xs h-9 bg-background"
                />
              </div>

              <div className="space-y-1">
                <Label className="font-bold text-[11px]">Category Status</Label>
                <Select value={catStatus} onValueChange={(val: any) => setCatStatus(val)}>
                  <SelectTrigger className="rounded-xl text-xs h-9 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* SECTION 2: DYNAMIC FORM FIELDS BUILDER */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-primary" />
                  2. Dynamic Form Fields ({modalFields.length})
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Add unlimited fields. These will appear dynamically when a user opens this category.
                </p>
              </div>

              <Button
                type="button"
                onClick={handleAddModalField}
                className="gap-1.5 text-xs font-bold rounded-xl h-8 px-3 bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
              >
                <Plus className="w-3.5 h-3.5" /> Add Field
              </Button>
            </div>

            {/* Field Items Container */}
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {modalFields.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-xs border border-dashed rounded-2xl space-y-2 bg-card">
                  <p>No fields added yet.</p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAddModalField}
                    className="gap-1 font-bold rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add First Field
                  </Button>
                </div>
              ) : (
                modalFields.map((field, fIdx) => (
                  <div
                    key={field.id || fIdx}
                    className="p-4 rounded-2xl border bg-card shadow-2xs space-y-3 transition-all hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between gap-2 border-b pb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-primary/10 text-primary font-bold text-[10px] flex items-center justify-center shrink-0">
                          {fIdx + 1}
                        </span>
                        <span className="font-bold text-xs text-foreground truncate">
                          {field.label || `Field ${fIdx + 1}`}
                        </span>
                        <Badge variant="outline" className="font-mono text-[9px] uppercase px-1.5 py-0">
                          {field.type}
                        </Badge>
                      </div>

                      {/* Field Reorder / Delete Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          size="sm"
                          type="button"
                          variant="ghost"
                          disabled={fIdx === 0}
                          onClick={() => handleMoveModalField(fIdx, 'up')}
                          className="h-7 w-7 p-0 text-muted-foreground"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          type="button"
                          variant="ghost"
                          disabled={fIdx === modalFields.length - 1}
                          onClick={() => handleMoveModalField(fIdx, 'down')}
                          className="h-7 w-7 p-0 text-muted-foreground"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          type="button"
                          variant="ghost"
                          onClick={() => handleDeleteModalField(fIdx)}
                          className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10"
                          title="Delete Field"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Field Basic Config Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="space-y-1 sm:col-span-1">
                        <Label className="text-[11px] font-semibold">Field Label *</Label>
                        <Input
                          value={field.label}
                          onChange={(e) => {
                            const newLabel = e.target.value;
                            const newKey = newLabel.toLowerCase().replace(/[^a-z0-9_]/g, '_');
                            handleUpdateModalField(fIdx, { label: newLabel, key: newKey });
                          }}
                          placeholder="e.g. RAM, Storage, Condition"
                          className="rounded-xl text-xs h-8 bg-background"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-1">
                        <Label className="text-[11px] font-semibold">Input Type</Label>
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
                            handleUpdateModalField(fIdx, updates);
                          }}
                        >
                          <SelectTrigger className="rounded-xl text-xs h-8 bg-background">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            {FIELD_TYPE_OPTIONS.map((opt) => (
                              <SelectItem key={opt.type} value={opt.type}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center justify-between p-2 rounded-xl border bg-muted/10 sm:col-span-1">
                        <span className="text-[11px] font-semibold">Required Field</span>
                        <Switch
                          checked={field.required}
                          onCheckedChange={(checked) => handleUpdateModalField(fIdx, { required: checked })}
                        />
                      </div>
                    </div>

                    {/* Placeholder & Help Text */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <Input
                        value={field.placeholder || ''}
                        onChange={(e) => handleUpdateModalField(fIdx, { placeholder: e.target.value })}
                        placeholder="Placeholder text (e.g. Enter serial barcode...)"
                        className="rounded-xl text-xs h-7 text-[11px] bg-background"
                      />
                      <Input
                        value={field.helpText || ''}
                        onChange={(e) => handleUpdateModalField(fIdx, { helpText: e.target.value })}
                        placeholder="Help text / tooltip (optional)"
                        className="rounded-xl text-xs h-7 text-[11px] bg-background"
                      />
                    </div>

                    {/* Options Manager for Dropdown & Radio Choice Fields */}
                    {['dropdown', 'radio'].includes(field.type) && (
                      <div className="space-y-2 pt-2 border-t text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[11px] text-primary uppercase">
                            Answer Choices & Price Impact (₹)
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddOptionToField(fIdx)}
                            className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Choice
                          </button>
                        </div>

                        <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                          {field.options?.map((opt, optIdx) => (
                            <div key={opt.id || optIdx} className="flex items-center gap-1.5">
                              <Input
                                value={opt.label}
                                onChange={(e) => handleUpdateOption(fIdx, optIdx, {
                                  label: e.target.value,
                                  value: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
                                })}
                                placeholder="Choice Label"
                                className="rounded-lg text-xs h-7 flex-1 bg-background"
                              />
                              <Input
                                type="number"
                                value={opt.valueModifier || 0}
                                onChange={(e) => handleUpdateOption(fIdx, optIdx, { valueModifier: Number(e.target.value) })}
                                placeholder="± ₹"
                                className="rounded-lg text-xs h-7 w-20 font-mono bg-background"
                                title="Valuation Modifier"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteOption(fIdx, optIdx)}
                                className="text-muted-foreground hover:text-destructive p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                ))
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-3 border-t">
            <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={handleSaveCategoryAndForm}
              className="gap-2 bg-primary text-primary-foreground font-bold rounded-xl shadow-xs hover:bg-primary/90"
            >
              <Check className="w-4 h-4" /> Save Category & Publish Form
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert */}
      <AlertDialog open={Boolean(deletingCatId)} onOpenChange={(open) => !open && setDeletingCatId(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold">Delete Category & Attached Form?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              This will permanently delete this category and all its dynamic form fields and rules.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground font-bold rounded-xl">
              Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
