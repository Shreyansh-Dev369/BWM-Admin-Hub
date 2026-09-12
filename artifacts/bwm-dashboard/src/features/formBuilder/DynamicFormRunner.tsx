import { useState } from 'react';
import { useFormBuilderStore } from '@/hooks/useFormBuilderStore';
import { FormField } from '@/types/formBuilder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  Check, ArrowRight, ArrowLeft, Send, Sparkles, 
  RotateCcw, CheckCircle2, ChevronDown, Receipt
} from 'lucide-react';

export function DynamicFormRunner() {
  const { toast } = useToast();
  const { 
    schemas, activeSchemaId, formValues, setFormValue, 
    resetFormValues, calculateValuation, submitForm 
  } = useFormBuilderStore();

  const activeSchema = schemas.find((s) => s.id === activeSchemaId);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Submit Modal State
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [inspectorName, setInspectorName] = useState('Alex Mercer');
  const [vendorName, setVendorName] = useState('Apex Tech Solutions');
  const [inspectionNotes, setInspectionNotes] = useState('');

  if (!activeSchema) {
    return (
      <div className="p-12 text-center text-muted-foreground border border-dashed rounded-3xl">
        Select a material above to begin assessment.
      </div>
    );
  }

  const sections = activeSchema.sections;
  const currentSectionName = sections[Math.min(currentStepIndex, sections.length - 1)] || sections[0];
  const valuation = calculateValuation();
  const totalSteps = sections.length;
  const isLastStep = currentStepIndex === totalSteps - 1;
  const isFirstStep = currentStepIndex === 0;

  // Filter fields belonging to current section
  const currentFields = activeSchema.fields.filter((f) => {
    if (f.section !== currentSectionName) return false;
    if (!f.condition) return true;
    const parentValue = formValues[f.condition.fieldId];
    if (f.condition.operator === 'equals') return parentValue === f.condition.value;
    if (f.condition.operator === 'not_equals') return parentValue !== f.condition.value;
    return true;
  });

  const handleNextStep = () => {
    if (isLastStep) {
      setIsSubmitModalOpen(true);
    } else {
      setCurrentStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSubmit = () => {
    const submission = submitForm(inspectorName, vendorName, inspectionNotes);
    setIsSubmitModalOpen(false);
    toast({
      title: 'Assessment Saved!',
      description: `Audit record ${submission.id} created with valuation ₹${submission.calculatedValuation.toLocaleString('en-IN')}`,
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      
      {/* Sleek Minimal Stepper Header */}
      <div className="bg-card border rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Step {currentStepIndex + 1} of {totalSteps}
            </div>
            <h2 className="text-lg font-extrabold text-foreground">
              {currentSectionName}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                resetFormValues();
                setCurrentStepIndex(0);
                toast({ title: 'Form Reset', description: 'Restored default values.' });
              }}
              className="text-xs text-muted-foreground hover:text-foreground h-8 gap-1.5 rounded-full"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </Button>
          </div>
        </div>

        {/* Minimal Progress Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {sections.map((secName, idx) => (
            <button
              key={secName}
              onClick={() => setCurrentStepIndex(idx)}
              className={cn(
                'group flex flex-col gap-1.5 text-left transition-all',
                idx === currentStepIndex
                  ? 'opacity-100'
                  : idx < currentStepIndex
                  ? 'opacity-70 hover:opacity-100'
                  : 'opacity-40 hover:opacity-70'
              )}
            >
              <div className={cn(
                'h-1.5 rounded-full transition-all',
                idx <= currentStepIndex ? 'bg-primary' : 'bg-muted'
              )} />
              <span className="text-[10px] font-semibold truncate text-muted-foreground group-hover:text-foreground">
                {secName}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Question Card for Active Step */}
      <Card className="border shadow-xs rounded-3xl overflow-hidden bg-card">
        <CardContent className="p-6 md:p-8 space-y-8">
          {currentFields.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-sm">
              No questions configured in this step. Click "Continue" to proceed.
            </div>
          ) : (
            currentFields.map((field) => (
              <div key={field.id} className="space-y-3">
                
                {/* Question Label */}
                <div className="flex items-baseline justify-between">
                  <Label className="text-sm font-bold text-foreground">
                    {field.label}
                    {field.required && <span className="text-primary ml-1">*</span>}
                  </Label>
                  {field.helpText && (
                    <span className="text-[11px] text-muted-foreground">{field.helpText}</span>
                  )}
                </div>

                {/* Option Cards (For Select / Radio choice fields) */}
                {['select', 'radio'].includes(field.type) && field.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {field.options.map((opt) => {
                      const isSelected = formValues[field.id] === opt.value;

                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setFormValue(field.id, opt.value)}
                          className={cn(
                            'relative p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2',
                            isSelected
                              ? 'bg-primary/10 border-primary text-primary font-bold shadow-xs ring-1 ring-primary'
                              : 'bg-background hover:bg-muted/40 border-border/70 text-foreground'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs leading-snug">{opt.label}</span>
                            {isSelected && (
                              <div className="w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </div>
                            )}
                          </div>

                          {opt.valueModifier !== undefined && opt.valueModifier !== 0 && (
                            <span className={cn(
                              'text-[10px] font-mono font-semibold',
                              opt.valueModifier > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                            )}>
                              {opt.valueModifier > 0 ? `+₹${opt.valueModifier.toLocaleString('en-IN')}` : `-₹${Math.abs(opt.valueModifier).toLocaleString('en-IN')}`}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Number Input */}
                {field.type === 'number' && (
                  <div className="relative max-w-xs">
                    <Input
                      type="number"
                      value={formValues[field.id] ?? ''}
                      onChange={(e) => setFormValue(field.id, Number(e.target.value))}
                      placeholder="Enter quantity / value..."
                      className="rounded-2xl text-sm font-semibold h-11 bg-background"
                    />
                  </div>
                )}

                {/* Text Input */}
                {field.type === 'text' && (
                  <Input
                    type="text"
                    value={formValues[field.id] ?? ''}
                    onChange={(e) => setFormValue(field.id, e.target.value)}
                    placeholder={field.placeholder || 'Type here...'}
                    className="rounded-2xl text-sm h-11 bg-background"
                  />
                )}

                {/* Slider */}
                {field.type === 'slider' && (
                  <div className="space-y-2 max-w-md bg-muted/20 p-4 rounded-2xl border">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">Adjust level:</span>
                      <span className="text-primary font-bold font-mono">{formValues[field.id] ?? 0}%</span>
                    </div>
                    <Slider
                      value={[Number(formValues[field.id]) || 0]}
                      max={100}
                      step={1}
                      onValueChange={(vals) => setFormValue(field.id, vals[0])}
                    />
                  </div>
                )}

                {/* Switch */}
                {field.type === 'switch' && (
                  <div className="flex items-center justify-between p-3.5 bg-muted/20 border rounded-2xl max-w-md">
                    <span className="text-xs font-semibold text-foreground">Include / Verified</span>
                    <Switch
                      checked={Boolean(formValues[field.id])}
                      onCheckedChange={(val) => setFormValue(field.id, val)}
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          onClick={handlePrevStep}
          disabled={isFirstStep}
          className="gap-2 rounded-2xl h-11 px-5 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </Button>

        <Button
          onClick={handleNextStep}
          className="gap-2 rounded-2xl h-11 px-6 text-xs font-bold bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          <span>{isLastStep ? 'Complete & Save Record' : 'Continue'}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Sleek Floating Valuation Card with Expandable Breakdown */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-full max-w-xl px-4 z-20">
        <div className="bg-foreground text-background rounded-2xl p-4 shadow-xl border border-foreground/10 flex items-center justify-between gap-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-background/15 flex items-center justify-center font-bold text-background">
              ₹
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-background/70 tracking-wider">
                Estimated Net Value
              </div>
              <div className="text-lg font-black font-mono tracking-tight text-background">
                ₹{valuation.totalValuation.toLocaleString('en-IN')}
                <span className="text-[10px] font-normal text-background/70 ml-1">/ unit</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Slide-out Itemized Breakdown Sheet */}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs text-background hover:bg-background/15 rounded-xl h-9 gap-1.5 font-semibold"
                >
                  <Receipt className="w-3.5 h-3.5" /> Price Breakdown
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="rounded-l-3xl p-6 space-y-5">
                <SheetHeader>
                  <SheetTitle className="text-base font-bold flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-primary" />
                    Valuation Breakdown
                  </SheetTitle>
                </SheetHeader>

                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-1">
                  <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                    Total Estimated Value
                  </div>
                  <div className="text-2xl font-black text-primary font-mono">
                    ₹{valuation.totalValuation.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Applied Specifications
                  </div>
                  <div className="space-y-2 text-xs">
                    {valuation.breakdown.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-1.5 border-b border-border/50">
                        <span className="text-muted-foreground truncate max-w-[200px]">{item.label}</span>
                        <span className={cn(
                          'font-mono font-bold shrink-0',
                          item.amount > 0 ? 'text-emerald-600 dark:text-emerald-400' : item.amount < 0 ? 'text-rose-500' : 'text-muted-foreground'
                        )}>
                          {item.amount > 0 ? `+₹${item.amount.toLocaleString('en-IN')}` : item.amount < 0 ? `-₹${Math.abs(item.amount).toLocaleString('en-IN')}` : '₹0'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <Button
              size="sm"
              onClick={() => setIsSubmitModalOpen(true)}
              className="bg-primary text-primary-foreground font-bold rounded-xl h-9 px-3.5 text-xs gap-1.5 shadow-xs"
            >
              <Send className="w-3.5 h-3.5" /> Save
            </Button>
          </div>
        </div>
      </div>

      {/* Save Audit Dialog */}
      <Dialog open={isSubmitModalOpen} onOpenChange={setIsSubmitModalOpen}>
        <DialogContent className="sm:max-w-[460px] rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Save Material Assessment
            </DialogTitle>
            <DialogDescription className="text-xs">
              Save this verified evaluation into admin records.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20">
              <div className="text-muted-foreground font-medium">Material Assessment</div>
              <div className="font-bold text-sm text-emerald-800 dark:text-emerald-300">
                {activeSchema.materialName} ({activeSchema.category})
              </div>
              <div className="text-emerald-700 dark:text-emerald-400 font-mono font-bold text-base pt-1">
                Final Value: ₹{valuation.totalValuation.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="insp">Inspector Name</Label>
              <Input
                id="insp"
                value={inspectorName}
                onChange={(e) => setInspectorName(e.target.value)}
                className="rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vend">Vendor / Source</Label>
              <Input
                id="vend"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                className="rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="not">Notes (Optional)</Label>
              <Textarea
                id="not"
                value={inspectionNotes}
                onChange={(e) => setInspectionNotes(e.target.value)}
                placeholder="Any special remarks..."
                className="rounded-xl text-xs resize-none h-16"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsSubmitModalOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleConfirmSubmit} className="gap-1.5 bg-primary text-primary-foreground font-bold rounded-xl">
              <Send className="w-3.5 h-3.5" /> Save Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
