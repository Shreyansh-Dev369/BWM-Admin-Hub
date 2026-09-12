import { useState } from 'react';
import { useFormBuilderStore } from '@/hooks/useFormBuilderStore';
import { MaterialSelectorBar } from '@/features/formBuilder/MaterialSelectorBar';
import { DynamicFormRunner } from '@/features/formBuilder/DynamicFormRunner';
import { SchemaFieldStudio } from '@/features/formBuilder/SchemaFieldStudio';
import { SubmissionsLog } from '@/features/formBuilder/SubmissionsLog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  PlayCircle, Settings2, History, Plus, 
  Sparkles, Check, ArrowRight, ArrowLeft, Package
} from 'lucide-react';

export function FormBuilderPage() {
  const { toast } = useToast();
  const { schemas, submissions, createCustomSchema } = useFormBuilderStore();
  const [activeTab, setActiveTab] = useState<'runner' | 'studio' | 'submissions'>('runner');

  // 2-Step "Create Material Form" Modal state
  const [isCreateSchemaOpen, setIsCreateSchemaOpen] = useState(false);
  const [creationStep, setCreationStep] = useState<1 | 2>(1);

  // Step 1 State: Material details
  const [newCollectionId, setNewCollectionId] = useState('');
  const [newMaterialName, setNewMaterialName] = useState('');
  const [newCategory, setNewCategory] = useState('E-Waste');
  const [newBaseValuation, setNewBaseValuation] = useState(2500);

  // Step 2 State: First Step & Initial question
  const [newSectionName, setNewSectionName] = useState('General Specifications');
  const [firstFieldLabel, setFirstFieldLabel] = useState('Brand / Manufacturer');
  const [firstFieldType, setFirstFieldType] = useState<'radio' | 'select' | 'text' | 'number'>('radio');

  const handleOpenCreateModal = () => {
    setCreationStep(1);
    setNewCollectionId(`mat_${Date.now().toString().slice(-4)}`);
    setNewMaterialName('');
    setNewCategory('E-Waste');
    setNewBaseValuation(2500);
    setNewSectionName('General Specifications');
    setFirstFieldLabel('Brand / Manufacturer');
    setFirstFieldType('radio');
    setIsCreateSchemaOpen(true);
  };

  const handleNextStep = () => {
    if (!newMaterialName.trim()) {
      toast({ title: 'Validation Error', description: 'Material name is required.', variant: 'destructive' });
      return;
    }
    setCreationStep(2);
  };

  const handleFinishCreateSchema = () => {
    const initialFields = [
      {
        id: firstFieldLabel.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'brand_grade',
        label: firstFieldLabel || 'Brand / Manufacturer',
        type: firstFieldType,
        required: true,
        section: newSectionName,
        options: ['radio', 'select'].includes(firstFieldType) ? [
          { label: 'Grade A / Premium Tier', value: 'tier_a', valueModifier: 1500 },
          { label: 'Standard Commercial Grade', value: 'tier_b', valueModifier: 500 },
          { label: 'Recycled Scrap Only', value: 'tier_c', valueModifier: -200 },
        ] : undefined,
      },
    ];

    createCustomSchema({
      materialId: `MAT-${newCollectionId.toUpperCase()}`,
      materialName: newMaterialName,
      category: newCategory,
      title: `${newMaterialName} Assessment Flow`,
      description: `Evaluation and real-time valuation for ${newMaterialName}`,
      iconName: 'Package',
      baseValuation: Number(newBaseValuation) || 1000,
      sections: [newSectionName, 'Condition & Diagnostic'],
      fields: initialFields,
    });

    setIsCreateSchemaOpen(false);
    setActiveTab('runner');
    toast({
      title: 'Material Created!',
      description: `Created new form for ${newMaterialName}.`,
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      
      {/* Top Clean Header */}
      <header className="px-6 py-5 border-b bg-card/60 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Material Assessment & Form Studio
            </h1>
            <p className="text-xs text-muted-foreground pt-0.5">
              Guided step-by-step evaluation, real-time rate calculator, and visual question editor.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={handleOpenCreateModal}
              className="gap-2 rounded-full text-xs font-bold bg-primary text-primary-foreground h-9 px-4 shadow-xs hover:bg-primary/90"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Material</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 max-w-6xl w-full mx-auto space-y-6">
        
        {/* Sleek Material Selector Strip */}
        <MaterialSelectorBar onOpenCreateSchemaModal={handleOpenCreateModal} />

        {/* Minimal Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)} className="w-full space-y-6">
          <div className="flex justify-center border-b pb-4">
            <TabsList className="bg-muted/60 p-1 rounded-full h-11 border">
              <TabsTrigger
                value="runner"
                className="gap-2 text-xs font-bold rounded-full px-5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <PlayCircle className="w-4 h-4 text-primary" />
                <span>Guided Assessment</span>
              </TabsTrigger>

              <TabsTrigger
                value="studio"
                className="gap-2 text-xs font-bold rounded-full px-5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <Settings2 className="w-4 h-4 text-primary" />
                <span>Form Editor</span>
              </TabsTrigger>

              <TabsTrigger
                value="submissions"
                className="gap-2 text-xs font-bold rounded-full px-5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <History className="w-4 h-4 text-primary" />
                <span>History ({submissions.length})</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: MINIMAL STEP-BY-STEP GUIDED FORM */}
          <TabsContent value="runner" className="mt-0 outline-none">
            <DynamicFormRunner />
          </TabsContent>

          {/* TAB 2: VISUAL FORM QUESTION EDITOR */}
          <TabsContent value="studio" className="mt-0 outline-none">
            <SchemaFieldStudio />
          </TabsContent>

          {/* TAB 3: AUDIT SUBMISSIONS LOG */}
          <TabsContent value="submissions" className="mt-0 outline-none">
            <SubmissionsLog />
          </TabsContent>
        </Tabs>

      </main>

      {/* 2-STEP CREATE MATERIAL MODAL */}
      <Dialog open={isCreateSchemaOpen} onOpenChange={setIsCreateSchemaOpen}>
        <DialogContent className="sm:max-w-[480px] rounded-3xl">
          
          <DialogHeader className="space-y-2 pb-2 border-b">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Package className="w-4 h-4 text-primary" />
                Create New Material Form
              </DialogTitle>
              <span className="text-[11px] font-semibold text-muted-foreground">Step {creationStep} of 2</span>
            </div>

            {/* Clean Progress Indicator */}
            <div className="flex items-center gap-2 pt-1 text-xs">
              <div className={cn(
                'flex items-center gap-1.5 font-bold',
                creationStep >= 1 ? 'text-primary' : 'text-muted-foreground'
              )}>
                <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px]">
                  1
                </span>
                <span>Details</span>
              </div>

              <div className="flex-1 h-0.5 bg-border" />

              <div className={cn(
                'flex items-center gap-1.5 font-bold',
                creationStep === 2 ? 'text-primary' : 'text-muted-foreground'
              )}>
                <span className={cn(
                  'w-5 h-5 rounded-full flex items-center justify-center text-[10px]',
                  creationStep === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                  2
                </span>
                <span>Initial Step</span>
              </div>
            </div>
          </DialogHeader>

          {/* STEP 1: MATERIAL DETAILS */}
          {creationStep === 1 && (
            <div className="space-y-4 py-2 text-xs">
              <div className="space-y-1.5">
                <Label className="font-bold">Material Name *</Label>
                <Input
                  value={newMaterialName}
                  onChange={(e) => setNewMaterialName(e.target.value)}
                  placeholder="e.g. Server Blade Racks, Lithium Iron Battery"
                  className="rounded-xl text-xs h-10"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="font-bold">Category</Label>
                  <Select value={newCategory} onValueChange={setNewCategory}>
                    <SelectTrigger className="text-xs bg-background rounded-xl h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="E-Waste">E-Waste</SelectItem>
                      <SelectItem value="Metals">Metals</SelectItem>
                      <SelectItem value="Plastics">Plastics</SelectItem>
                      <SelectItem value="Batteries">Batteries</SelectItem>
                      <SelectItem value="Rubber">Rubber</SelectItem>
                      <SelectItem value="Cable Scrap">Cable Scrap</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold">Base Valuation (₹)</Label>
                  <Input
                    type="number"
                    value={newBaseValuation}
                    onChange={(e) => setNewBaseValuation(Number(e.target.value))}
                    placeholder="e.g. 2500"
                    className="text-xs font-mono rounded-xl h-10"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: FIRST STEP & QUESTION */}
          {creationStep === 2 && (
            <div className="space-y-4 py-2 text-xs">
              <div className="space-y-1.5">
                <Label className="font-bold">First Step Name</Label>
                <Input
                  value={newSectionName}
                  onChange={(e) => setNewSectionName(e.target.value)}
                  placeholder="e.g. General Specifications"
                  className="rounded-xl text-xs h-10"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="font-bold">First Question Title</Label>
                  <Input
                    value={firstFieldLabel}
                    onChange={(e) => setFirstFieldLabel(e.target.value)}
                    placeholder="e.g. Brand / Condition"
                    className="rounded-xl text-xs h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold">Input Style</Label>
                  <Select value={firstFieldType} onValueChange={(val: any) => setFirstFieldType(val)}>
                    <SelectTrigger className="text-xs bg-background rounded-xl h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="radio">Choice Cards</SelectItem>
                      <SelectItem value="select">Dropdown</SelectItem>
                      <SelectItem value="text">Text Input</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t">
            {creationStep === 1 ? (
              <>
                <Button variant="outline" onClick={() => setIsCreateSchemaOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button onClick={handleNextStep} className="gap-1.5 bg-primary text-primary-foreground font-bold rounded-xl">
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setCreationStep(1)} className="gap-1.5 rounded-xl">
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
                <Button onClick={handleFinishCreateSchema} className="gap-1.5 bg-primary text-primary-foreground font-bold rounded-xl">
                  <Check className="w-4 h-4" /> Create Material
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
