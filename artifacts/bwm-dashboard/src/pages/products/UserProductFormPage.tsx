import { useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { useProductFormStore } from '@/hooks/useProductFormStore';
import { FormField } from '@/types/productFormBuilder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  ArrowLeft, CheckCircle2, AlertCircle, Upload, Send, Sparkles,
  Layers, Package, ShieldCheck, Download, Check, RefreshCw
} from 'lucide-react';

export function UserProductFormPage() {
  const [, params] = useRoute('/products/:productId/categories/:categoryId/form');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { products, categories, forms, submitForm } = useProductFormStore();

  const productId = params?.productId;
  const categoryId = params?.categoryId;

  const product = products.find((p) => p.id === productId);
  const category = categories.find((c) => c.id === categoryId);
  const form = forms.find((f) => f.categoryId === categoryId && f.status === 'published') || forms.find((f) => f.categoryId === categoryId);

  // Form State
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitterName, setSubmitterName] = useState('Rahul Deshmukh');
  const [submitterEmail, setSubmitterEmail] = useState('rahul.d@apexrecycle.in');
  const [submitterPhone, setSubmitterPhone] = useState('+91 98450 12345');
  const [vendorName, setVendorName] = useState('Apex Industrial Recycling');
  
  // Submission Success State
  const [submittedReceipt, setSubmittedReceipt] = useState<any | null>(null);

  if (!product || !category) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-muted-foreground text-sm">Product or Category not found.</p>
        <Button onClick={() => setLocation('/products')} className="gap-2 rounded-xl">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Button>
      </div>
    );
  }

  if (!form || form.fields.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-12 text-center space-y-4 bg-card border rounded-3xl mt-8">
        <AlertCircle className="w-12 h-12 mx-auto text-amber-500" />
        <h3 className="font-extrabold text-lg text-foreground">No Published Form Found</h3>
        <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
          The category <strong>"{category.name}"</strong> under <strong>{product.name}</strong> does not have an active published form yet.
        </p>
        <Button
          onClick={() => setLocation(`/products/${product.id}/categories/${category.id}/builder`)}
          className="gap-2 rounded-xl font-bold bg-primary text-primary-foreground"
        >
          <Sparkles className="w-4 h-4" /> Open Form Builder Studio
        </Button>
      </div>
    );
  }

  const activeFields = form.fields.filter((f) => f.active);

  const handleValueChange = (key: string, value: any) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  // Evaluate conditional visibility
  const isFieldVisible = (field: FormField): boolean => {
    if (!field.condition || !field.condition.fieldKey) return true;
    const parentVal = formValues[field.condition.fieldKey];
    const targetVal = field.condition.value;

    switch (field.condition.operator) {
      case 'equals':
        return String(parentVal) === String(targetVal);
      case 'not_equals':
        return String(parentVal) !== String(targetVal);
      case 'contains':
        return String(parentVal || '').toLowerCase().includes(String(targetVal || '').toLowerCase());
      case 'is_empty':
        return parentVal === undefined || parentVal === null || parentVal === '' || (Array.isArray(parentVal) && parentVal.length === 0);
      case 'is_not_empty':
        return parentVal !== undefined && parentVal !== null && parentVal !== '' && (!Array.isArray(parentVal) || parentVal.length > 0);
      default:
        return true;
    }
  };

  // Form Submit Handler with Validation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    for (const field of activeFields) {
      if (!isFieldVisible(field)) continue;
      if (['heading', 'paragraph', 'divider'].includes(field.type)) continue;

      const val = formValues[field.key] ?? field.defaultValue;

      // Required validation
      if (field.required) {
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
          newErrors[field.key] = field.validation?.customErrorMessage || `${field.label} is required.`;
          continue;
        }
      }

      // Min/Max length for text
      if (typeof val === 'string' && val.length > 0) {
        if (field.validation?.minLength && val.length < field.validation.minLength) {
          newErrors[field.key] = `Minimum length is ${field.validation.minLength} characters.`;
        } else if (field.validation?.maxLength && val.length > field.validation.maxLength) {
          newErrors[field.key] = `Maximum length is ${field.validation.maxLength} characters.`;
        }
      }

      // Min/Max for number & currency
      if (typeof val === 'number' && !isNaN(val)) {
        if (field.validation?.minValue !== undefined && val < field.validation.minValue) {
          newErrors[field.key] = `Minimum value allowed is ${field.validation.minValue}.`;
        } else if (field.validation?.maxValue !== undefined && val > field.validation.maxValue) {
          newErrors[field.key] = `Maximum value allowed is ${field.validation.maxValue}.`;
        }
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast({
        title: 'Validation Error',
        description: `Please complete all ${Object.keys(newErrors).length} required field(s).`,
        variant: 'destructive',
      });
      return;
    }

    // Process submission
    const submissionResult = submitForm({
      productId: product.id,
      productName: product.name,
      categoryId: category.id,
      categoryName: category.name,
      formId: form.id,
      formVersion: form.version,
      userDetails: {
        name: submitterName,
        email: submitterEmail,
        phone: submitterPhone,
        vendorName: vendorName,
      },
      values: formValues,
      fieldsSnapshot: form.fields,
      status: 'submitted',
    });

    setSubmittedReceipt(submissionResult);
    toast({
      title: 'Submission Recorded!',
      description: `Submission ID #${submissionResult.id} stored in database.`,
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      
      {/* Top Breadcrumb Navigation Strip */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation(`/products/${product.id}`)}
          className="gap-1.5 text-xs text-muted-foreground hover:text-foreground rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to {product.name}
        </Button>

        <Badge variant="outline" className="text-xs font-mono">
          Form Version v{form.version} ({form.status})
        </Badge>
      </div>

      {submittedReceipt ? (
        /* SUCCESS RECEIPT STATE */
        <div className="bg-card border rounded-3xl p-8 shadow-sm space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-xs px-3 py-1">
              {submittedReceipt.id}
            </Badge>
            <h2 className="text-2xl font-black text-foreground">Form Submission Successful!</h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              Your intake audit record for <strong>{product.name} ({category.name})</strong> has been verified and registered into BWM Admin Hub.
            </p>
          </div>

          {/* Submission Summary Table */}
          <div className="bg-muted/30 border rounded-2xl p-5 text-left text-xs space-y-3">
            <div className="font-bold text-foreground flex items-center justify-between border-b pb-2">
              <span>Submitted Data Summary</span>
              <span className="font-mono text-muted-foreground">{new Date(submittedReceipt.submittedAt).toLocaleString()}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-muted-foreground block text-[11px]">Product / Category</span>
                <strong className="text-foreground">{product.name} → {category.name}</strong>
              </div>
              <div>
                <span className="text-muted-foreground block text-[11px]">Submitted By</span>
                <strong className="text-foreground">{submittedReceipt.userDetails?.name} ({submittedReceipt.userDetails?.vendorName})</strong>
              </div>
            </div>

            <div className="border-t pt-3 space-y-2">
              <span className="text-muted-foreground block text-[11px] font-bold uppercase">Field Values Captured:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(submittedReceipt.values).map(([key, val]) => {
                  const fieldDef = form.fields.find((f) => f.key === key);
                  return (
                    <div key={key} className="p-2 rounded-lg bg-background border flex flex-col">
                      <span className="text-[10px] text-muted-foreground truncate">{fieldDef?.label || key}</span>
                      <strong className="text-xs text-foreground truncate">{String(val)}</strong>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              onClick={() => {
                setSubmittedReceipt(null);
                setFormValues({});
              }}
              variant="outline"
              className="gap-2 rounded-xl font-semibold"
            >
              <RefreshCw className="w-4 h-4" /> Submit Another Entry
            </Button>

            <Button
              onClick={() => setLocation('/form-submissions')}
              className="gap-2 rounded-xl font-bold bg-primary text-primary-foreground"
            >
              <ShieldCheck className="w-4 h-4" /> View in Submissions Log
            </Button>
          </div>
        </div>
      ) : (
        /* DYNAMIC FORM CANVAS */
        <div className="bg-card border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          
          {/* Header */}
          <div className="space-y-2 border-b pb-5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                {product.name}
              </span>
              <span className="text-muted-foreground text-xs">•</span>
              <span className="text-xs text-muted-foreground font-semibold">
                {category.name}
              </span>
            </div>
            <h1 className="text-xl font-extrabold text-foreground tracking-tight">
              {form.title}
            </h1>
            {form.description && (
              <p className="text-xs text-muted-foreground leading-relaxed">{form.description}</p>
            )}
          </div>

          {/* Submitter Details Strip */}
          <div className="bg-muted/20 border rounded-2xl p-4 space-y-3">
            <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-primary" /> Submitter & Vendor Information
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <Label className="text-[11px]">Inspector / Submitter Name</Label>
                <Input
                  value={submitterName}
                  onChange={(e) => setSubmitterName(e.target.value)}
                  className="rounded-xl text-xs h-9 bg-background"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px]">Vendor / Partner Organization</Label>
                <Input
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  className="rounded-xl text-xs h-9 bg-background"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Fields Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {activeFields.map((field) => {
              if (!isFieldVisible(field)) return null;

              const fieldError = errors[field.key];
              const currentVal = formValues[field.key] ?? field.defaultValue ?? '';

              // Layout Components
              if (field.type === 'heading') {
                return (
                  <div key={field.id} className="pt-3 border-t">
                    <h3 className="text-sm font-extrabold text-foreground">{field.label}</h3>
                    {field.helpText && <p className="text-xs text-muted-foreground">{field.helpText}</p>}
                  </div>
                );
              }

              if (field.type === 'paragraph') {
                return (
                  <div key={field.id} className="text-xs text-muted-foreground leading-relaxed p-3 bg-muted/20 rounded-xl">
                    {field.label}
                  </div>
                );
              }

              if (field.type === 'divider') {
                return <Separator key={field.id} className="my-4" />;
              }

              return (
                <div key={field.id} className="space-y-1.5">
                  <Label className="text-xs font-semibold flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      {field.label}
                      {field.required && <span className="text-rose-500 font-bold">*</span>}
                    </span>
                  </Label>

                  {field.helpText && (
                    <p className="text-[11px] text-muted-foreground">{field.helpText}</p>
                  )}

                  {/* FIELD RENDERERS */}
                  {field.type === 'text' && (
                    <Input
                      placeholder={field.placeholder || 'Enter value...'}
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value)}
                      className={cn('rounded-xl text-xs h-10', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'textarea' && (
                    <Textarea
                      placeholder={field.placeholder || 'Enter details...'}
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value)}
                      className={cn('rounded-xl text-xs resize-none h-24', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'number' && (
                    <Input
                      type="number"
                      placeholder={field.placeholder || '0'}
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value === '' ? '' : Number(e.target.value))}
                      className={cn('rounded-xl text-xs h-10 font-mono', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'currency' && (
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-muted-foreground font-bold">
                        {field.validation?.currencySymbol || '₹'}
                      </span>
                      <Input
                        type="number"
                        placeholder={field.placeholder || '0.00'}
                        value={currentVal}
                        disabled={field.readOnly}
                        onChange={(e) => handleValueChange(field.key, e.target.value === '' ? '' : Number(e.target.value))}
                        className={cn('pl-8 rounded-xl text-xs h-10 font-mono font-bold', fieldError && 'border-rose-500')}
                      />
                    </div>
                  )}

                  {field.type === 'email' && (
                    <Input
                      type="email"
                      placeholder={field.placeholder || 'name@domain.com'}
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value)}
                      className={cn('rounded-xl text-xs h-10', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'phone' && (
                    <Input
                      type="tel"
                      placeholder={field.placeholder || '+91 98765 43210'}
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value)}
                      className={cn('rounded-xl text-xs h-10', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'url' && (
                    <Input
                      type="url"
                      placeholder={field.placeholder || 'https://...'}
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value)}
                      className={cn('rounded-xl text-xs h-10', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'date' && (
                    <Input
                      type="date"
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value)}
                      className={cn('rounded-xl text-xs h-10', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'time' && (
                    <Input
                      type="time"
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value)}
                      className={cn('rounded-xl text-xs h-10', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'datetime' && (
                    <Input
                      type="datetime-local"
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => handleValueChange(field.key, e.target.value)}
                      className={cn('rounded-xl text-xs h-10', fieldError && 'border-rose-500')}
                    />
                  )}

                  {field.type === 'dropdown' && (
                    <Select
                      value={currentVal}
                      disabled={field.readOnly}
                      onValueChange={(val) => handleValueChange(field.key, val)}
                    >
                      <SelectTrigger className={cn('rounded-xl text-xs h-10 bg-background', fieldError && 'border-rose-500')}>
                        <SelectValue placeholder={field.placeholder || 'Select option...'} />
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
                      disabled={field.readOnly}
                      onValueChange={(val) => handleValueChange(field.key, val)}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1"
                    >
                      {field.options?.map((opt) => {
                        const isChecked = currentVal === opt.value;
                        return (
                          <label
                            key={opt.id || opt.value}
                            className={cn(
                              'flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all',
                              isChecked
                                ? 'border-primary bg-primary/5 font-bold shadow-2xs'
                                : 'border-border/60 hover:bg-muted/20'
                            )}
                          >
                            <div className="flex items-center gap-2.5">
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

                  {field.type === 'checkbox' && (
                    <div className="flex items-center gap-2.5 p-3 rounded-2xl border bg-muted/10">
                      <Checkbox
                        checked={Boolean(currentVal)}
                        disabled={field.readOnly}
                        onCheckedChange={(checked) => handleValueChange(field.key, Boolean(checked))}
                        id={field.key}
                      />
                      <label htmlFor={field.key} className="text-xs font-semibold cursor-pointer">
                        {field.placeholder || 'I confirm and agree to the specified conditions'}
                      </label>
                    </div>
                  )}

                  {field.type === 'multiselect' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {field.options?.map((opt) => {
                        const list = Array.isArray(currentVal) ? currentVal : [];
                        const isChecked = list.includes(opt.value);

                        return (
                          <label
                            key={opt.id || opt.value}
                            className={cn(
                              'flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all',
                              isChecked
                                ? 'border-primary bg-primary/5 font-bold shadow-2xs'
                                : 'border-border/60 hover:bg-muted/20'
                            )}
                          >
                            <div className="flex items-center gap-2.5">
                              <Checkbox
                                checked={isChecked}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    handleValueChange(field.key, [...list, opt.value]);
                                  } else {
                                    handleValueChange(field.key, list.filter((v: any) => v !== opt.value));
                                  }
                                }}
                              />
                              <span className="text-xs">{opt.label}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {field.type === 'switch' && (
                    <div className="flex items-center justify-between p-3.5 rounded-2xl border bg-muted/10">
                      <span className="text-xs text-foreground font-semibold">Enable option</span>
                      <Switch
                        checked={Boolean(currentVal)}
                        disabled={field.readOnly}
                        onCheckedChange={(checked) => handleValueChange(field.key, checked)}
                      />
                    </div>
                  )}

                  {(field.type === 'file' || field.type === 'image') && (
                    <div className="p-4 border-2 border-dashed rounded-2xl text-center space-y-2 bg-muted/5 hover:bg-muted/10 transition-colors">
                      <Upload className="w-6 h-6 mx-auto text-muted-foreground" />
                      <div className="text-xs font-semibold text-foreground">
                        {field.type === 'image' ? 'Upload inspection photos' : 'Attach PDF / inspection test report'}
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        Max {field.validation?.maxFileSizeMB || 10} MB file size
                      </p>
                    </div>
                  )}

                  {fieldError && (
                    <p className="text-[11px] font-semibold text-rose-500 flex items-center gap-1 pt-0.5">
                      <AlertCircle className="w-3 h-3" /> {fieldError}
                    </p>
                  )}
                </div>
              );
            })}

            <div className="pt-5 border-t flex justify-end">
              <Button
                type="submit"
                className="gap-2 font-bold rounded-2xl px-8 h-12 text-sm bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
              >
                <Send className="w-4 h-4" /> Submit Completed Form
              </Button>
            </div>
          </form>

        </div>
      )}

    </div>
  );
}
