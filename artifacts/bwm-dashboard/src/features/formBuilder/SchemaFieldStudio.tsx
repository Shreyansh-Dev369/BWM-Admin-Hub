import { useState } from 'react';
import { useFormBuilderStore } from '@/hooks/useFormBuilderStore';
import { FormField, FieldType, FieldOption } from '@/types/formBuilder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, Trash2, Edit2, ArrowUp, ArrowDown, Sparkles,
  ListChecks, Type, Hash, SlidersHorizontal, ToggleLeft,
  CheckCircle2, FolderPlus
} from 'lucide-react';

const TYPE_LABELS: Record<FieldType, { name: string; icon: any }> = {
  radio: { name: 'Choice Cards', icon: CheckCircle2 },
  select: { name: 'Dropdown Menu', icon: ListChecks },
  text: { name: 'Short Text', icon: Type },
  number: { name: 'Numeric Quantity', icon: Hash },
  slider: { name: 'Percentage Slider', icon: SlidersHorizontal },
  switch: { name: 'Yes/No Switch', icon: ToggleLeft },
  checkbox: { name: 'Checkbox', icon: CheckCircle2 },
  textarea: { name: 'Long Text', icon: Type },
};

export function SchemaFieldStudio() {
  const { toast } = useToast();
  const { 
    schemas, activeSchemaId,
    addFieldToSchema, removeFieldFromSchema, updateFieldInSchema,
    addSectionToSchema, deleteSectionFromSchema,
    moveField
  } = useFormBuilderStore();

  const activeSchema = schemas.find((s) => s.id === activeSchemaId) || schemas[0];

  // Add / Edit Section Modal
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');

  // Add / Edit Question Modal
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [targetSection, setTargetSection] = useState('');
  const [questionLabel, setQuestionLabel] = useState('');
  const [questionType, setQuestionType] = useState<FieldType>('radio');
  const [questionHelpText, setQuestionHelpText] = useState('');
  const [questionRequired, setQuestionRequired] = useState(true);
  const [questionOptions, setQuestionOptions] = useState<FieldOption[]>([
    { label: 'Option A', value: 'option_a', valueModifier: 500 },
    { label: 'Option B', value: 'option_b', valueModifier: 0 },
  ]);

  if (!activeSchema) {
    return <div className="p-12 text-center text-muted-foreground">No form selected.</div>;
  }

  const handleOpenAddQuestion = (secName: string) => {
    setEditingFieldId(null);
    setTargetSection(secName);
    setQuestionLabel('');
    setQuestionType('radio');
    setQuestionHelpText('');
    setQuestionRequired(true);
    setQuestionOptions([
      { label: 'Option 1', value: 'opt_1', valueModifier: 500 },
      { label: 'Option 2', value: 'opt_2', valueModifier: 0 },
    ]);
    setIsQuestionModalOpen(true);
  };

  const handleOpenEditQuestion = (field: FormField) => {
    setEditingFieldId(field.id);
    setTargetSection(field.section);
    setQuestionLabel(field.label);
    setQuestionType(field.type);
    setQuestionHelpText(field.helpText || '');
    setQuestionRequired(Boolean(field.required));
    setQuestionOptions(field.options ? [...field.options] : [
      { label: 'Option 1', value: 'opt_1', valueModifier: 500 },
    ]);
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestion = () => {
    if (!questionLabel.trim()) {
      toast({ title: 'Validation Error', description: 'Question title is required.', variant: 'destructive' });
      return;
    }

    if (editingFieldId) {
      updateFieldInSchema(activeSchema.id, editingFieldId, {
        label: questionLabel,
        type: questionType,
        section: targetSection,
        helpText: questionHelpText || undefined,
        required: questionRequired,
        options: ['radio', 'select'].includes(questionType) ? questionOptions : undefined,
      });
      toast({ title: 'Question Updated', description: `Saved changes to "${questionLabel}".` });
    } else {
      const fieldId = questionLabel.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const newField: FormField = {
        id: `${fieldId}_${Date.now().toString().slice(-4)}`,
        label: questionLabel,
        type: questionType,
        section: targetSection,
        helpText: questionHelpText || undefined,
        required: questionRequired,
        options: ['radio', 'select'].includes(questionType) ? questionOptions : undefined,
      };
      addFieldToSchema(activeSchema.id, newField);
      toast({ title: 'Question Added', description: `Added "${questionLabel}" to ${targetSection}.` });
    }

    setIsQuestionModalOpen(false);
  };

  const handleAddSectionSubmit = () => {
    if (!newSectionName.trim()) return;
    addSectionToSchema(activeSchema.id, newSectionName.trim());
    setIsAddSectionOpen(false);
    setNewSectionName('');
    toast({ title: 'Step Added', description: `Created step "${newSectionName}".` });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      
      {/* Top Form Header Summary */}
      <div className="bg-card border rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
            Visual Form Builder
          </div>
          <h2 className="text-lg font-extrabold text-foreground">
            {activeSchema.materialName} ({activeSchema.category})
          </h2>
          <p className="text-xs text-muted-foreground pt-0.5">
            Organize questions into steps with instant price modifiers.
          </p>
        </div>

        <Button
          onClick={() => setIsAddSectionOpen(true)}
          className="gap-2 rounded-2xl h-10 px-4 text-xs font-bold bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
        >
          <FolderPlus className="w-4 h-4" /> Add New Step
        </Button>
      </div>

      {/* Step by Step Question Cards */}
      <div className="space-y-6">
        {activeSchema.sections.map((secName, secIdx) => {
          const secFields = activeSchema.fields.filter((f) => f.section === secName);

          return (
            <div key={secName} className="bg-card border rounded-3xl overflow-hidden shadow-xs">
              
              {/* Step Header */}
              <div className="bg-muted/30 p-4 px-6 border-b flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center">
                    {secIdx + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{secName}</h3>
                    <span className="text-[11px] text-muted-foreground">{secFields.length} questions in this step</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleOpenAddQuestion(secName)}
                    className="h-8 text-xs gap-1.5 text-primary hover:bg-primary/10 rounded-xl font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Question
                  </Button>
                  
                  {activeSchema.sections.length > 1 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteSectionFromSchema(activeSchema.id, secName)}
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive rounded-xl"
                      title="Delete step"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Questions List */}
              <div className="p-4 sm:p-6 space-y-3">
                {secFields.length === 0 ? (
                  <div className="text-center py-6 text-xs text-muted-foreground border border-dashed rounded-2xl">
                    No questions in this step yet. Click "Add Question" above.
                  </div>
                ) : (
                  secFields.map((field, fIdx) => {
                    const TypeIcon = TYPE_LABELS[field.type]?.icon || Sparkles;

                    return (
                      <div
                        key={field.id}
                        className="p-4 rounded-2xl border bg-background hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                            <TypeIcon className="w-4 h-4" />
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-foreground">{field.label}</span>
                              {field.required && <span className="text-[10px] text-primary font-bold">Required</span>}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                              <span>{TYPE_LABELS[field.type]?.name || field.type}</span>
                              {field.options && (
                                <span>• {field.options.length} choices</span>
                              )}
                              {field.helpText && <span>• "{field.helpText}"</span>}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 self-end sm:self-auto shrink-0">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => moveField(activeSchema.id, field.id, 'up')}
                            disabled={fIdx === 0}
                            className="h-8 w-8 p-0 rounded-lg text-muted-foreground"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => moveField(activeSchema.id, field.id, 'down')}
                            disabled={fIdx === secFields.length - 1}
                            className="h-8 w-8 p-0 rounded-lg text-muted-foreground"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleOpenEditQuestion(field)}
                            className="h-8 text-xs gap-1 rounded-xl text-primary font-semibold"
                          >
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFieldFromSchema(activeSchema.id, field.id)}
                            className="h-8 w-8 p-0 rounded-lg text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Add / Edit Question Dialog Modal */}
      <Dialog open={isQuestionModalOpen} onOpenChange={setIsQuestionModalOpen}>
        <DialogContent className="sm:max-w-[480px] rounded-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {editingFieldId ? 'Edit Question' : 'Add New Question'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Configure the question label, input type, and price modifiers.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="font-bold">Question Title / Prompt</Label>
              <Input
                value={questionLabel}
                onChange={(e) => setQuestionLabel(e.target.value)}
                placeholder="e.g. Battery Health, SSD Storage, Body Condition"
                className="rounded-xl text-xs h-10"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="font-bold">Input Type</Label>
                <Select value={questionType} onValueChange={(val: any) => setQuestionType(val)}>
                  <SelectTrigger className="rounded-xl text-xs h-10 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="radio">Choice Cards</SelectItem>
                    <SelectItem value="select">Dropdown Menu</SelectItem>
                    <SelectItem value="text">Short Text Input</SelectItem>
                    <SelectItem value="number">Numeric Quantity</SelectItem>
                    <SelectItem value="slider">Percentage Slider</SelectItem>
                    <SelectItem value="switch">Yes/No Switch</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">Step / Section</Label>
                <Select value={targetSection} onValueChange={setTargetSection}>
                  <SelectTrigger className="rounded-xl text-xs h-10 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {activeSchema.sections.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Options Builder for Choice Cards & Dropdown */}
            {['radio', 'select'].includes(questionType) && (
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="font-bold text-xs">Answer Choices & Price Impact (₹)</Label>
                  <button
                    type="button"
                    onClick={() => setQuestionOptions([...questionOptions, { label: `Option ${questionOptions.length + 1}`, value: `opt_${Date.now()}`, valueModifier: 0 }])}
                    className="text-[11px] text-primary hover:underline font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Choice
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {questionOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={opt.label}
                        onChange={(e) => {
                          const updated = [...questionOptions];
                          updated[idx].label = e.target.value;
                          updated[idx].value = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '_');
                          setQuestionOptions(updated);
                        }}
                        placeholder="Choice name"
                        className="rounded-xl text-xs h-9 flex-1"
                      />
                      <Input
                        type="number"
                        value={opt.valueModifier || 0}
                        onChange={(e) => {
                          const updated = [...questionOptions];
                          updated[idx].valueModifier = Number(e.target.value);
                          setQuestionOptions(updated);
                        }}
                        placeholder="± ₹"
                        className="rounded-xl text-xs h-9 w-24 font-mono"
                      />
                      {questionOptions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setQuestionOptions(questionOptions.filter((_, i) => i !== idx))}
                          className="text-muted-foreground hover:text-destructive p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5 pt-2 border-t">
              <Label className="font-bold">Help Text (Optional)</Label>
              <Input
                value={questionHelpText}
                onChange={(e) => setQuestionHelpText(e.target.value)}
                placeholder="e.g. Check battery health in system settings"
                className="rounded-xl text-xs h-10"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/20 border">
              <span className="font-semibold text-xs text-foreground">Required Question</span>
              <Switch checked={questionRequired} onCheckedChange={setQuestionRequired} />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t">
            <Button variant="outline" onClick={() => setIsQuestionModalOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleSaveQuestion} className="gap-1.5 bg-primary text-primary-foreground font-bold rounded-xl">
              Save Question
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Step Dialog Modal */}
      <Dialog open={isAddSectionOpen} onOpenChange={setIsAddSectionOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Add New Step</DialogTitle>
            <DialogDescription className="text-xs">
              Create a new grouped section in this material's assessment flow.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2 space-y-2">
            <Label className="text-xs font-bold">Step Name</Label>
            <Input
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value)}
              placeholder="e.g. Display & Touch Condition"
              className="rounded-xl text-xs h-10"
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsAddSectionOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleAddSectionSubmit} className="bg-primary text-primary-foreground font-bold rounded-xl">
              Add Step
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
