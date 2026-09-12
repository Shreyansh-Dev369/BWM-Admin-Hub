import { useState } from 'react';
import { FormField, FieldType } from '@/types/productFormBuilder';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Smartphone, Tablet, Monitor, Eye, CheckCircle2,
  AlertCircle, Upload, FileText, Sparkles, Send
} from 'lucide-react';

interface FormPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formTitle: string;
  formDescription?: string;
  fields: FormField[];
  productName: string;
  categoryName: string;
}

export function FormPreviewModal({
  open,
  onOpenChange,
  formTitle,
  formDescription,
  fields,
  productName,
  categoryName,
}: FormPreviewModalProps) {
  const { toast } = useToast();
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [testSubmitted, setTestSubmitted] = useState(false);

  const activeFields = fields.filter((f) => f.active);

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

  // Check conditional visibility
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

  const handleTestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    for (const field of activeFields) {
      if (!isFieldVisible(field)) continue;
      if (['heading', 'paragraph', 'divider'].includes(field.type)) continue;

      const val = formValues[field.key];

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
        title: 'Validation Failed',
        description: `Please fix the ${Object.keys(newErrors).length} highlighted error(s) in the form.`,
        variant: 'destructive',
      });
    } else {
      setErrors({});
      setTestSubmitted(true);
      toast({
        title: 'Preview Test Passed!',
        description: 'All field validations and conditional logic succeeded.',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[92vh] flex flex-col p-0 rounded-3xl overflow-hidden bg-background">
        
        {/* Modal Top Bar */}
        <DialogHeader className="px-6 py-4 border-b bg-card flex flex-row items-center justify-between shrink-0 space-y-0">
          <div>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Eye className="w-4 h-4 text-primary" /> Live Form Preview & Interactive Simulator
            </DialogTitle>
            <DialogDescription className="text-xs">
              Test validations, responsive layouts, and conditional logic in real-time.
            </DialogDescription>
          </div>

          {/* Device Switcher Pills */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border">
            <Button
              size="sm"
              variant={deviceMode === 'desktop' ? 'secondary' : 'ghost'}
              onClick={() => setDeviceMode('desktop')}
              className="h-7 px-2.5 text-xs gap-1 rounded-lg"
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </Button>
            <Button
              size="sm"
              variant={deviceMode === 'tablet' ? 'secondary' : 'ghost'}
              onClick={() => setDeviceMode('tablet')}
              className="h-7 px-2.5 text-xs gap-1 rounded-lg"
            >
              <Tablet className="w-3.5 h-3.5" /> Tablet
            </Button>
            <Button
              size="sm"
              variant={deviceMode === 'mobile' ? 'secondary' : 'ghost'}
              onClick={() => setDeviceMode('mobile')}
              className="h-7 px-2.5 text-xs gap-1 rounded-lg"
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </Button>
          </div>
        </DialogHeader>

        {/* Preview Viewport Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-muted/20 flex justify-center items-start">
          <div
            className={cn(
              'w-full transition-all duration-300 bg-card border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6',
              deviceMode === 'mobile' && 'max-w-sm',
              deviceMode === 'tablet' && 'max-w-xl',
              deviceMode === 'desktop' && 'max-w-3xl'
            )}
          >
            {/* Form Header */}
            <div className="space-y-2 border-b pb-5">
              <div className="flex items-center gap-2 text-xs text-primary font-bold">
                <span>{productName}</span>
                <span>/</span>
                <span>{categoryName}</span>
              </div>
              <h2 className="text-xl font-extrabold tracking-tight text-foreground">{formTitle}</h2>
              {formDescription && (
                <p className="text-xs text-muted-foreground leading-relaxed">{formDescription}</p>
              )}
            </div>

            {testSubmitted ? (
              <div className="p-8 text-center bg-emerald-500/10 border border-emerald-500/20 rounded-3xl space-y-3">
                <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-bold text-base text-foreground">Form Submission Simulation Succeeded!</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  All required fields were supplied correctly. In live mode, this will create a new immutable submission entry in the Admin Hub.
                </p>
                <Button
                  size="sm"
                  onClick={() => setTestSubmitted(false)}
                  className="rounded-xl font-bold bg-primary text-primary-foreground mt-2"
                >
                  Fill Again
                </Button>
              </div>
            ) : (
              <form onSubmit={handleTestSubmit} className="space-y-5">
                {activeFields.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground text-xs border border-dashed rounded-2xl">
                    No active fields configured in this form. Add fields from the left palette.
                  </div>
                ) : (
                  activeFields.map((field) => {
                    if (!isFieldVisible(field)) return null;

                    const fieldError = errors[field.key];
                    const currentVal = formValues[field.key] ?? field.defaultValue ?? '';

                    // Layout Components
                    if (field.type === 'heading') {
                      return (
                        <div key={field.id} className="pt-2">
                          <h3 className="text-base font-extrabold text-foreground">{field.label}</h3>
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
                      return <Separator key={field.id} className="my-3" />;
                    }

                    return (
                      <div key={field.id} className="space-y-1.5">
                        <Label className="text-xs font-semibold flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            {field.label}
                            {field.required && <span className="text-rose-500 font-bold">*</span>}
                          </span>
                          {field.condition && (
                            <span className="text-[10px] text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-1.5 py-0.5 rounded font-mono">
                              Conditional
                            </span>
                          )}
                        </Label>

                        {field.helpText && (
                          <p className="text-[11px] text-muted-foreground">{field.helpText}</p>
                        )}

                        {/* RENDER FIELD CONTROLS */}
                        {field.type === 'text' && (
                          <Input
                            placeholder={field.placeholder || 'Enter text...'}
                            value={currentVal}
                            disabled={field.readOnly}
                            onChange={(e) => handleValueChange(field.key, e.target.value)}
                            className={cn('rounded-xl text-xs h-10', fieldError && 'border-rose-500')}
                          />
                        )}

                        {field.type === 'textarea' && (
                          <Textarea
                            placeholder={field.placeholder || 'Enter notes or details...'}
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
                                    'flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all',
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
                              {field.type === 'image' ? 'Click to select product photos' : 'Click or drop inspection files here'}
                            </div>
                            <p className="text-[10px] text-muted-foreground">
                              Allowed: {field.validation?.allowedFileTypes?.join(', ') || 'All types'} (Max {field.validation?.maxFileSizeMB || 10} MB)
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
                  })
                )}

                {activeFields.length > 0 && (
                  <div className="pt-4 border-t flex justify-end">
                    <Button
                      type="submit"
                      className="gap-2 font-bold rounded-2xl px-6 h-11 bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
                    >
                      <Send className="w-4 h-4" /> Simulate Form Submission
                    </Button>
                  </div>
                )}
              </form>
            )}

          </div>
        </div>

      </DialogContent>
    </Dialog>
  );
}
