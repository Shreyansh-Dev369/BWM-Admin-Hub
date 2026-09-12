import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared';
import { mockRoles } from '@/mock/roles';
import { Button } from '@/components/ui/button';
import { Plus, Users, Shield, Check, X, Edit, Trash2, KeyRound } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const modules = [
  'Dashboard', 'Vendors', 'Customers', 'Bookings', 'Wallet', 
  'Transactions', 'Commission', 'Reports', 'Analytics', 'Settings'
];

type PermissionType = 'view' | 'create' | 'edit' | 'delete';
type RolePermissions = Record<string, Record<string, Record<PermissionType, boolean>>>;

const initialPermissions: RolePermissions = {
  'R-1': modules.reduce((acc, mod) => {
    acc[mod] = { view: true, create: true, edit: true, delete: true };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
  'R-2': modules.reduce((acc, mod) => {
    const isOpsMod = ['Dashboard', 'Vendors', 'Customers', 'Bookings', 'Reports', 'Analytics'].includes(mod);
    acc[mod] = {
      view: isOpsMod,
      create: isOpsMod,
      edit: isOpsMod,
      delete: isOpsMod && ['Vendors', 'Customers'].includes(mod)
    };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
  'R-3': modules.reduce((acc, mod) => {
    const isFinMod = ['Wallet', 'Transactions', 'Commission', 'Reports', 'Analytics'].includes(mod);
    acc[mod] = {
      view: isFinMod,
      create: isFinMod,
      edit: isFinMod,
      delete: false
    };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
  'R-4': modules.reduce((acc, mod) => {
    const isSupMod = ['Dashboard', 'Vendors', 'Customers', 'Bookings', 'Settings'].includes(mod);
    acc[mod] = {
      view: isSupMod,
      create: isSupMod && ['Vendors', 'Customers'].includes(mod),
      edit: isSupMod && ['Vendors', 'Customers'].includes(mod),
      delete: false
    };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
  'R-5': modules.reduce((acc, mod) => {
    const isViewMod = ['Dashboard', 'Reports', 'Analytics'].includes(mod);
    acc[mod] = {
      view: isViewMod,
      create: false,
      edit: false,
      delete: false
    };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
};

export function RoleManagement() {
  const { toast } = useToast();
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(mockRoles[0].id);

  const [permissions, setPermissions] = useState<RolePermissions>(initialPermissions);
  const [tempPermissions, setTempPermissions] = useState<RolePermissions>(initialPermissions);

  const handleTogglePermission = (mod: string, type: PermissionType) => {
    setTempPermissions((prev) => {
      const rolePerms = prev[selectedRole] || {
        view: false, create: false, edit: false, delete: false
      };
      const modPerms = rolePerms[mod] || {
        view: false, create: false, edit: false, delete: false
      };
      return {
        ...prev,
        [selectedRole]: {
          ...rolePerms,
          [mod]: {
            ...modPerms,
            [type]: !modPerms[type]
          }
        }
      };
    });
  };

  const handleSave = () => {
    setPermissions(tempPermissions);
    const roleName = mockRoles.find((r) => r.id === selectedRole)?.name || 'Role';
    toast({
      title: "Permissions Saved",
      description: `Permissions matrix for "${roleName}" has been saved successfully.`,
    });
  };

  const handleDiscard = () => {
    setTempPermissions(permissions);
    toast({
      title: "Changes Discarded",
      description: "Any unsaved permission edits have been discarded.",
      variant: "destructive"
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8 max-w-7xl mx-auto"
    >
      <PageHeader 
        title="Role & Access Management" 
        description="Configure fine-grained permissions and platform access for team members."
        actions={
          <Button onClick={() => setRoleModalOpen(true)} className="bg-primary text-primary-foreground shadow-sm">
            <Plus className="w-4 h-4 mr-2" /> Create New Role
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {mockRoles.map((role, idx) => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => setSelectedRole(role.id)}
            className={cn(
              "bg-card border rounded-xl p-5 transition-all cursor-pointer group flex flex-col h-full",
              selectedRole === role.id 
                ? "border-primary ring-1 ring-primary/20 shadow-md bg-primary/[0.02]" 
                : "border-border shadow-sm hover:border-primary/50 hover:shadow-md"
            )}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                selectedRole === role.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-primary/10 text-primary group-hover:bg-primary/20"
              )}>
                <Shield className="w-6 h-6" />
              </div>
              <div className="flex items-center text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-full border border-border shadow-sm">
                <Users className="w-3.5 h-3.5 mr-1.5" /> {role.userCount}
              </div>
            </div>
            
            <h3 className="font-bold text-foreground mb-1.5 text-lg">{role.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{role.description}</p>
            
            <div className="flex gap-2 pt-4 border-t border-border mt-auto opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="outline" size="sm" className="flex-1 h-8 text-xs font-medium">
                <Edit className="w-3 h-3 mr-1.5" /> Edit
              </Button>
              {role.name !== 'Super Admin' && role.name !== 'Admin' && (
                <Button variant="outline" size="sm" className="w-8 h-8 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm flex flex-col">
        <div className="p-6 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/20 rounded-t-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-background border border-border flex items-center justify-center shadow-sm">
              <KeyRound className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                Permissions Matrix
              </h3>
              <p className="text-sm text-muted-foreground">
                Configuring access for <strong className="text-foreground font-semibold px-1.5 py-0.5 bg-background border border-border rounded ml-1">{mockRoles.find(r => r.id === selectedRole)?.name}</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <div className="w-4 h-4 rounded bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center"><Check className="w-3 h-3 text-emerald-600" /></div> Granted
            </span>
            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <div className="w-4 h-4 rounded bg-muted border border-border flex items-center justify-center"><X className="w-3 h-3 text-muted-foreground opacity-50" /></div> Denied
            </span>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-background border-b border-border text-muted-foreground uppercase text-xs tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold w-1/3">System Module</th>
                <th className="px-6 py-4 font-semibold text-center">View / Read</th>
                <th className="px-6 py-4 font-semibold text-center">Create / Add</th>
                <th className="px-6 py-4 font-semibold text-center">Edit / Modify</th>
                <th className="px-6 py-4 font-semibold text-center text-rose-500/80">Delete / Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {modules.map((mod, idx) => {
                const rolePerms = tempPermissions[selectedRole] || {
                  view: false, create: false, edit: false, delete: false
                };
                const modPerms = rolePerms[mod] || {
                  view: false, create: false, edit: false, delete: false
                };

                const permissionTypes: PermissionType[] = ['view', 'create', 'edit', 'delete'];

                return (
                  <tr key={idx} className="hover:bg-muted/10 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">{mod}</td>
                    
                    {permissionTypes.map((type) => {
                      const isGranted = modPerms[type];
                      return (
                        <td key={type} className="px-6 py-4">
                          <div className="flex justify-center">
                            {isGranted ? (
                              <button 
                                onClick={() => handleTogglePermission(mod, type)}
                                className="w-6 h-6 rounded border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 transition-colors flex items-center justify-center shadow-sm"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleTogglePermission(mod, type)}
                                className="w-6 h-6 rounded border border-border bg-background hover:bg-muted transition-colors flex items-center justify-center"
                              >
                                <X className="w-4 h-4 text-muted-foreground/40" />
                              </button>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-5 border-t border-border bg-muted/10 flex justify-end gap-3 rounded-b-xl">
          <Button variant="outline" onClick={handleDiscard}>Discard Changes</Button>
          <Button className="shadow-sm" onClick={handleSave}>Save Permissions Matrix</Button>
        </div>
      </div>

      <Dialog open={roleModalOpen} onOpenChange={setRoleModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create Custom Role</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground">Define a new role before assigning granular permissions.</p>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role Name</label>
              <input type="text" className="w-full p-2.5 text-sm border border-border rounded-lg bg-background outline-none focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="e.g. Finance Auditor" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea 
                className="w-full p-2.5 text-sm border border-border rounded-lg bg-background outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 resize-none h-24" 
                placeholder="Briefly describe the responsibilities of this role..."
              ></textarea>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleModalOpen(false)}>Cancel</Button>
            <Button onClick={() => setRoleModalOpen(false)}>Create Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}