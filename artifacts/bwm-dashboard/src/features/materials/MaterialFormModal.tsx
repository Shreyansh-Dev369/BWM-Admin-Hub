import { useState, useEffect } from 'react';
import { Material, CategoryNames } from '@/hooks/useMaterials';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

interface MaterialFormModalProps {
  material: Material | null; // null means "Add New", otherwise "Edit"
  isOpen: boolean;
  onClose: () => void;
}

export function MaterialFormModal({ material, isOpen, onClose }: MaterialFormModalProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('basic');
  
  const [formData, setFormData] = useState<Partial<Material>>({
    name: '',
    category: 'Metals',
    subcategory: '',
    grade: '',
    description: '',
    estimatedPrice: 0,
    unit: 'kg',
    demand: 'Medium',
    aiSupported: false,
    recyclablePercent: 80,
    hazardLevel: 'None',
    carbonSavings: 100,
  });

  useEffect(() => {
    if (material && isOpen) {
      setFormData(material);
    } else if (isOpen) {
      setFormData({
        name: '',
        category: 'Metals',
        subcategory: '',
        grade: '',
        description: '',
        estimatedPrice: 0,
        unit: 'kg',
        demand: 'Medium',
        aiSupported: false,
        recyclablePercent: 80,
        hazardLevel: 'None',
        carbonSavings: 100,
      });
      setActiveTab('basic');
    }
  }, [material, isOpen]);

  const handleChange = (field: keyof Material, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    toast({
      title: material ? 'Material Updated' : 'Material Created',
      description: `${formData.name} has been successfully saved to the catalog.`,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>{material ? 'Edit Material' : 'Add New Material'}</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-6 pt-2">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="eco">Eco & Risk</TabsTrigger>
              <TabsTrigger value="ai">AI Rules</TabsTrigger>
            </TabsList>
          </div>

          <div className="p-6 h-[400px] overflow-y-auto">
            <TabsContent value="basic" className="space-y-4 mt-0">
              <div className="space-y-2">
                <Label htmlFor="name">Material Name</Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={(e) => handleChange('name', e.target.value)} 
                  placeholder="e.g. Copper Wire (Bare)" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={formData.category} onValueChange={(val) => handleChange('category', val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CategoryNames.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subcategory">Subcategory</Label>
                  <Input 
                    id="subcategory" 
                    value={formData.subcategory} 
                    onChange={(e) => handleChange('subcategory', e.target.value)} 
                    placeholder="e.g. Copper" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="grade">Grade</Label>
                <Input 
                  id="grade" 
                  value={formData.grade} 
                  onChange={(e) => handleChange('grade', e.target.value)} 
                  placeholder="e.g. Grade A" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description" 
                  value={formData.description} 
                  onChange={(e) => handleChange('description', e.target.value)} 
                  placeholder="Material description and source..."
                  className="resize-none h-24"
                />
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="space-y-4 mt-0">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Base Price (₹)</Label>
                  <Input 
                    id="price" 
                    type="number" 
                    value={formData.estimatedPrice} 
                    onChange={(e) => handleChange('estimatedPrice', Number(e.target.value))} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Input 
                    id="unit" 
                    value={formData.unit} 
                    onChange={(e) => handleChange('unit', e.target.value)} 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Current Demand</Label>
                <Select value={formData.demand} onValueChange={(val) => handleChange('demand', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>

            <TabsContent value="eco" className="space-y-6 mt-0">
              <div className="space-y-2">
                <Label>Hazard Level</Label>
                <Select value={formData.hazardLevel} onValueChange={(val) => handleChange('hazardLevel', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">None (Safe)</SelectItem>
                    <SelectItem value="Low">Low Risk</SelectItem>
                    <SelectItem value="Medium">Medium Risk</SelectItem>
                    <SelectItem value="High">High Risk (Hazardous)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label>Recyclable Percentage</Label>
                  <span className="text-sm font-medium">{formData.recyclablePercent}%</span>
                </div>
                <Slider 
                  value={[formData.recyclablePercent || 0]} 
                  max={100} 
                  step={1}
                  onValueChange={([val]) => handleChange('recyclablePercent', val)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="carbon">Carbon Savings (kg CO₂ / tonne)</Label>
                <Input 
                  id="carbon" 
                  type="number" 
                  value={formData.carbonSavings} 
                  onChange={(e) => handleChange('carbonSavings', Number(e.target.value))} 
                />
              </div>
            </TabsContent>

            <TabsContent value="ai" className="space-y-6 mt-0">
              <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                <div className="space-y-0.5">
                  <Label className="text-base">AI Classification Support</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable vision models to automatically detect and classify this material during intake.
                  </p>
                </div>
                <Switch 
                  checked={formData.aiSupported} 
                  onCheckedChange={(val) => handleChange('aiSupported', val)} 
                />
              </div>

              {formData.aiSupported && (
                <div className="space-y-4 p-4 rounded-lg bg-indigo-50/50 border border-indigo-100 dark:bg-indigo-500/5 dark:border-indigo-500/20">
                  <div className="space-y-2">
                    <Label>Visual Synonyms (Comma separated)</Label>
                    <Input placeholder="e.g. scrap wire, copper cable, bare copper" />
                  </div>
                  <div className="space-y-2">
                    <Label>Confidence Threshold</Label>
                    <Select defaultValue="85">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="75">75% (Lenient)</SelectItem>
                        <SelectItem value="85">85% (Standard)</SelectItem>
                        <SelectItem value="95">95% (Strict)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="px-6 py-4 border-t bg-muted/20">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>{material ? 'Save Changes' : 'Add Material'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}