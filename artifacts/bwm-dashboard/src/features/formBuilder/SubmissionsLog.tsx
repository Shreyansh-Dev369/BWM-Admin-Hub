import { useState } from 'react';
import { useFormBuilderStore } from '@/hooks/useFormBuilderStore';
import { FormSubmission } from '@/types/formBuilder';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Search, Eye, Trash2, Printer, FileText, CheckCircle2, Download, Code2, ArrowUpDown } from 'lucide-react';

export function SubmissionsLog() {
  const { toast } = useToast();
  const { submissions, deleteSubmission } = useFormBuilderStore();
  const [search, setSearch] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<FormSubmission | null>(null);

  const filteredSubmissions = submissions.filter(
    (s) =>
      s.id.toLowerCase().includes(search.toLowerCase()) ||
      s.materialName.toLowerCase().includes(search.toLowerCase()) ||
      s.vendorName.toLowerCase().includes(search.toLowerCase()) ||
      s.inspectorName.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    deleteSubmission(id);
    toast({ title: 'Record Deleted', description: `Audit record ${id} removed.` });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    if (submissions.length === 0) return;
    const headers = ['Audit ID', 'Material Name', 'Category', 'Vendor', 'Inspector', 'Calculated Valuation (₹)', 'Date', 'Status'];
    const rows = submissions.map((s) => [
      s.id,
      `"${s.materialName}"`,
      `"${s.category}"`,
      `"${s.vendorName}"`,
      `"${s.inspectorName}"`,
      s.calculatedValuation,
      new Date(s.submittedAt).toLocaleDateString(),
      s.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `material_audits_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast({ title: 'CSV Exported', description: 'Exported all audits to CSV file.' });
  };

  return (
    <div className="space-y-6">
      
      <Card className="border shadow-xs rounded-2xl overflow-hidden bg-card">
        <CardHeader className="py-4 px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b bg-muted/20">
          <div>
            <CardTitle className="text-base font-bold">Material Inspection Audit Submissions</CardTitle>
            <CardDescription className="text-xs">
              Archive of evaluated material intake forms, verified specifications, and calculated valuation receipts.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative w-full md:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search audit ID, vendor, material..."
                className="pl-9 bg-background text-xs rounded-xl h-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={handleExportCsv}
              className="gap-1.5 text-xs rounded-xl h-9 shrink-0 font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead className="w-[120px] text-xs font-bold">Audit ID</TableHead>
                <TableHead className="text-xs font-bold">Material Name</TableHead>
                <TableHead className="text-xs font-bold">Category</TableHead>
                <TableHead className="text-xs font-bold">Vendor / Source</TableHead>
                <TableHead className="text-xs font-bold">Inspector</TableHead>
                <TableHead className="text-xs font-bold">Calculated Valuation</TableHead>
                <TableHead className="text-xs font-bold">Date</TableHead>
                <TableHead className="text-right text-xs font-bold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubmissions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground text-xs">
                    No inspection audit submissions found matching search.
                  </TableCell>
                </TableRow>
              ) : (
                filteredSubmissions.map((sub) => (
                  <TableRow key={sub.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-mono font-bold text-xs text-primary">{sub.id}</TableCell>
                    <TableCell className="font-semibold text-xs text-foreground">{sub.materialName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-bold rounded-md">
                        {sub.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{sub.vendorName}</TableCell>
                    <TableCell className="text-xs text-foreground/80">{sub.inspectorName}</TableCell>
                    <TableCell className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                      ₹{sub.calculatedValuation.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(sub.submittedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedSubmission(sub)}
                          className="h-8 text-xs gap-1 rounded-lg"
                        >
                          <Eye className="w-3.5 h-3.5 text-primary" /> View
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(sub.id)}
                          className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Submission Detail Modal */}
      <Dialog open={Boolean(selectedSubmission)} onOpenChange={(open) => !open && setSelectedSubmission(null)}>
        {selectedSubmission && (
          <DialogContent className="sm:max-w-[550px] max-h-[85vh] overflow-y-auto rounded-2xl">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="border-primary/30 text-primary font-bold rounded-md">
                  {selectedSubmission.id} • {selectedSubmission.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {new Date(selectedSubmission.submittedAt).toLocaleString()}
                </span>
              </div>
              <DialogTitle className="text-lg font-bold pt-2">
                {selectedSubmission.materialName} Inspection Certificate
              </DialogTitle>
              <DialogDescription className="text-xs">
                Audited by {selectedSubmission.inspectorName} for {selectedSubmission.vendorName}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-emerald-100/50 border border-emerald-200 dark:from-emerald-950/20 dark:to-card dark:border-emerald-500/20 flex justify-between items-center shadow-2xs">
                <div>
                  <span className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">
                    Total Calculated Valuation
                  </span>
                  <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 font-mono pt-0.5">
                    ₹{selectedSubmission.calculatedValuation.toLocaleString('en-IN')}
                  </div>
                </div>
                <CheckCircle2 className="w-8 h-8 text-emerald-500 opacity-80" />
              </div>

              <div className="space-y-2">
                <span className="font-bold uppercase text-[11px] text-muted-foreground">Verified Specifications</span>
                <div className="p-3.5 rounded-xl border bg-muted/20 space-y-2 font-mono text-xs">
                  {Object.entries(selectedSubmission.values).map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-border/40 pb-1 last:border-0">
                      <span className="text-muted-foreground font-medium font-sans capitalize">{k.replace('_', ' ')}:</span>
                      <span className="font-bold text-foreground">{String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedSubmission.notes && (
                <div className="space-y-1">
                  <span className="font-bold text-xs">Inspector Notes & Diagnostics:</span>
                  <p className="text-muted-foreground bg-card p-3.5 rounded-xl border italic text-xs leading-relaxed">
                    "{selectedSubmission.notes}"
                  </p>
                </div>
              )}
            </div>

            <DialogFooter className="flex justify-between sm:justify-between items-center pt-2 border-t">
              <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5 text-xs rounded-xl">
                <Printer className="w-3.5 h-3.5" /> Print / Export PDF
              </Button>
              <Button size="sm" onClick={() => setSelectedSubmission(null)} className="rounded-xl">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

    </div>
  );
}
