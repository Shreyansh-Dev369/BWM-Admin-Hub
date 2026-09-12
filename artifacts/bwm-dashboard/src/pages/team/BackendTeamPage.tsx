import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, MetricCard } from '@/components/shared';
import { mockEmployees } from '@/mock/employees';
import { mockRoles } from '@/mock/roles';
import { Employee, Role } from '@/types';
import { AvatarWithFallback } from '@/components/shared/AvatarWithFallback';
import { Button } from '@/components/ui/button';
import {
  Users,
  Shield,
  Plus,
  Check,
  X,
  Edit,
  Trash2,
  KeyRound,
  Mail,
  Phone,
  Briefcase,
  UserCheck,
  ShieldAlert,
  Building
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const MODULES = [
  'Dashboard',
  'Vendors (DB)',
  'Customers',
  'Registration Approvals',
  'Bookings',
  'Wallet Control',
  'Transactions',
  'Commission',
  'Reports & Analytics',
  'Backend Team & Roles',
  'Settings'
];

type PermissionType = 'view' | 'create' | 'edit' | 'delete';
type RolePermissions = Record<string, Record<string, Record<PermissionType, boolean>>>;

const initialPermissions: RolePermissions = {
  'R-1': MODULES.reduce((acc, mod) => {
    acc[mod] = { view: true, create: true, edit: true, delete: true };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
  'R-2': MODULES.reduce((acc, mod) => {
    const isOps = ['Dashboard', 'Vendors (DB)', 'Customers', 'Registration Approvals', 'Bookings', 'Reports & Analytics'].includes(mod);
    acc[mod] = {
      view: isOps,
      create: isOps,
      edit: isOps,
      delete: isOps && ['Vendors (DB)', 'Customers'].includes(mod)
    };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
  'R-3': MODULES.reduce((acc, mod) => {
    const isFin = ['Wallet Control', 'Transactions', 'Commission', 'Reports & Analytics'].includes(mod);
    acc[mod] = {
      view: isFin,
      create: isFin,
      edit: isFin,
      delete: false
    };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
  'R-4': MODULES.reduce((acc, mod) => {
    const isSup = ['Dashboard', 'Vendors (DB)', 'Customers', 'Bookings', 'Registration Approvals'].includes(mod);
    acc[mod] = {
      view: isSup,
      create: isSup,
      edit: isSup,
      delete: false
    };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
  'R-5': MODULES.reduce((acc, mod) => {
    const isView = ['Dashboard', 'Reports & Analytics'].includes(mod);
    acc[mod] = {
      view: isView,
      create: false,
      edit: false,
      delete: false
    };
    return acc;
  }, {} as Record<string, Record<PermissionType, boolean>>),
};

export function BackendTeamPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'employees' | 'roles'>('employees');
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [roles, setRoles] = useState<Role[]>(mockRoles);
  const [selectedRole, setSelectedRole] = useState(mockRoles[0].id);

  const [permissions, setPermissions] = useState<RolePermissions>(initialPermissions);
  const [tempPermissions, setTempPermissions] = useState<RolePermissions>(initialPermissions);

  // Employee modal states
  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empDepartment, setEmpDepartment] = useState('Operations');
  const [empDesignation, setEmpDesignation] = useState('');
  const [empRoleId, setEmpRoleId] = useState('R-2');

  // Role modal state
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const openAddEmployeeModal = () => {
    setEditingEmployee(null);
    setEmpName('');
    setEmpEmail('');
    setEmpPhone('');
    setEmpDepartment('Operations');
    setEmpDesignation('');
    setEmpRoleId('R-2');
    setEmployeeModalOpen(true);
  };

  const openEditEmployeeModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setEmpName(emp.name);
    setEmpEmail(emp.email);
    setEmpPhone(emp.phone);
    setEmpDepartment(emp.department);
    setEmpDesignation(emp.designation);
    setEmpRoleId(emp.roleId);
    setEmployeeModalOpen(true);
  };

  const handleSaveEmployee = () => {
    if (!empName.trim() || !empEmail.trim()) {
      toast({ title: 'Validation Error', description: 'Name and email are required.', variant: 'destructive' });
      return;
    }

    const assignedRole = roles.find(r => r.id === empRoleId)?.name || 'Operations Lead';

    if (editingEmployee) {
      const updated: Employee = {
        ...editingEmployee,
        name: empName.trim(),
        email: empEmail.trim(),
        phone: empPhone.trim(),
        department: empDepartment,
        designation: empDesignation.trim() || empDepartment + ' Executive',
        roleId: empRoleId,
        roleName: assignedRole,
      };
      setEmployees(employees.map(e => e.id === updated.id ? updated : e));
      toast({ title: 'Employee Updated', description: `${updated.name}'s details saved.` });
    } else {
      const newEmp: Employee = {
        id: `EMP-${Date.now().toString().slice(-4)}`,
        name: empName.trim(),
        email: empEmail.trim(),
        phone: empPhone.trim() || '+91 98000 00000',
        department: empDepartment,
        designation: empDesignation.trim() || empDepartment + ' Associate',
        roleId: empRoleId,
        roleName: assignedRole,
        status: 'active',
        lastActive: 'Just registered',
        avatarColor: 'hsl(215 70% 40%)'
      };
      setEmployees([newEmp, ...employees]);
      toast({ title: 'Employee Created', description: `${newEmp.name} added to Backend Team Database.` });
    }
    setEmployeeModalOpen(false);
  };

  const handleToggleStatus = (emp: Employee) => {
    const nextStatus = emp.status === 'active' ? 'inactive' : 'active';
    setEmployees(employees.map(e => e.id === emp.id ? { ...e, status: nextStatus } : e));
    toast({ title: 'Status Changed', description: `${emp.name} is now ${nextStatus}.` });
  };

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

  const handleSavePermissions = () => {
    setPermissions(tempPermissions);
    const roleName = roles.find((r) => r.id === selectedRole)?.name || 'Role';
    toast({
      title: "Permissions Saved",
      description: `Access control matrix for "${roleName}" has been updated.`,
    });
  };

  const employeeColumns = [
    {
      header: 'Employee Name',
      accessorKey: 'name' as keyof Employee,
      sortable: true,
      cell: (item: Employee) => (
        <div className="flex items-center gap-3">
          <AvatarWithFallback name={item.name} color={item.avatarColor} className="w-9 h-9 rounded-lg shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold text-foreground truncate">{item.name}</div>
            <div className="text-xs text-muted-foreground font-mono">{item.id} • {item.email}</div>
          </div>
        </div>
      )
    },
    {
      header: 'Department',
      accessorKey: 'department' as keyof Employee,
      sortable: true,
      cell: (item: Employee) => (
        <span className="text-xs font-medium text-foreground flex items-center gap-1.5">
          <Building className="w-3.5 h-3.5 text-muted-foreground" /> {item.department}
        </span>
      )
    },
    {
      header: 'Designation / Title',
      accessorKey: 'designation' as keyof Employee,
      sortable: true,
    },
    {
      header: 'Assigned Role',
      accessorKey: 'roleName' as keyof Employee,
      sortable: true,
      cell: (item: Employee) => (
        <span className="px-2 py-0.5 rounded text-xs font-bold bg-primary/10 text-primary border border-primary/20">
          {item.roleName}
        </span>
      )
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof Employee,
      sortable: true,
      cell: (item: Employee) => (
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${item.status === 'active' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-500/10 text-slate-500'}`}>
          {item.status.toUpperCase()}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (item: Employee) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => openEditEmployeeModal(item)}>
            <Edit className="w-3.5 h-3.5 mr-1" /> Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 text-xs ${item.status === 'active' ? 'text-amber-600 hover:text-amber-700 hover:bg-amber-50' : 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50'}`}
            onClick={() => handleToggleStatus(item)}
          >
            {item.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      )
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <PageHeader
        title="Backend Team Database & Role Management"
        description="Manage backend employees, department allocation, and granular module permissions."
        actions={
          <div className="flex gap-2">
            <Button onClick={openAddEmployeeModal}>
              <Plus className="w-4 h-4 mr-2" /> Add Employee
            </Button>
          </div>
        }
      />

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard title="Total Team Members" value={employees.length} />
        <MetricCard
          title="Active Staff"
          value={employees.filter((e) => e.status === 'active').length}
          className="border-emerald-200/50 bg-emerald-500/5"
        />
        <MetricCard
          title="Departments"
          value={Array.from(new Set(employees.map(e => e.department))).length}
          className="border-blue-200/50 bg-blue-500/5"
        />
        <MetricCard
          title="Configured Roles"
          value={roles.length}
          className="border-purple-200/50 bg-purple-500/5"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b pb-3">
        <button
          onClick={() => setActiveTab('employees')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'employees'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          <Users className="w-4 h-4" /> Employee Directory ({employees.length})
        </button>
        <button
          onClick={() => setActiveTab('roles')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'roles'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          <Shield className="w-4 h-4" /> Role & Permissions Matrix ({roles.length})
        </button>
      </div>

      {/* TAB 1: Employees */}
      {activeTab === 'employees' && (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <DataTable
            data={employees}
            columns={employeeColumns}
            searchKey="name"
            searchPlaceholder="Search employees by name, email, department..."
          />
        </div>
      )}

      {/* TAB 2: Roles & Permissions Matrix */}
      {activeTab === 'roles' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {roles.map((role) => (
              <div
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={cn(
                  "bg-card border rounded-xl p-4 transition-all cursor-pointer flex flex-col justify-between",
                  selectedRole === role.id 
                    ? "border-primary ring-2 ring-primary/20 shadow-md bg-primary/[0.02]" 
                    : "border-border shadow-sm hover:border-primary/40"
                )}
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                      selectedRole === role.id ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                    )}>
                      <Shield className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      {employees.filter(e => e.roleId === role.id).length} Users
                    </span>
                  </div>
                  <h4 className="font-bold text-foreground text-sm mb-1">{role.name}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-2">{role.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Permissions Matrix */}
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-muted/20 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-primary" />
                  Granular Permissions for {roles.find(r => r.id === selectedRole)?.name}
                </h3>
                <p className="text-xs text-muted-foreground">Click checkboxes to toggle view, create, edit, and delete rights.</p>
              </div>
              <Button size="sm" onClick={handleSavePermissions}>
                Save Permissions
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border uppercase tracking-wider text-[10px] text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3.5 font-bold">Module</th>
                    <th className="px-6 py-3.5 font-bold text-center">View / Read</th>
                    <th className="px-6 py-3.5 font-bold text-center">Create / Add</th>
                    <th className="px-6 py-3.5 font-bold text-center">Edit / Modify</th>
                    <th className="px-6 py-3.5 font-bold text-center text-rose-600">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {MODULES.map((mod) => {
                    const rolePerms = tempPermissions[selectedRole] || {
                      view: false, create: false, edit: false, delete: false
                    };
                    const modPerms = rolePerms[mod] || {
                      view: false, create: false, edit: false, delete: false
                    };

                    return (
                      <tr key={mod} className="hover:bg-muted/20">
                        <td className="px-6 py-3 font-semibold text-foreground">{mod}</td>
                        {(['view', 'create', 'edit', 'delete'] as PermissionType[]).map((type) => (
                          <td key={type} className="px-6 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleTogglePermission(mod, type)}
                              className={`w-6 h-6 rounded border inline-flex items-center justify-center transition-colors ${
                                modPerms[type]
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600'
                                  : 'bg-background border-border text-muted-foreground/30 hover:bg-muted'
                              }`}
                            >
                              {modPerms[type] ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                            </button>
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Employee Dialog */}
      <Dialog open={employeeModalOpen} onOpenChange={setEmployeeModalOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>{editingEmployee ? 'Edit Backend Employee' : 'Add New Backend Employee'}</DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-3 text-xs">
            <div>
              <label className="font-semibold block mb-1">Full Name *</label>
              <input
                type="text"
                className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                placeholder="e.g. Ramesh Chandra"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Work Email *</label>
              <input
                type="email"
                className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                placeholder="ramesh@bwm.com"
                value={empEmail}
                onChange={(e) => setEmpEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Phone Number</label>
              <input
                type="text"
                className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                placeholder="+91 98000 00000"
                value={empPhone}
                onChange={(e) => setEmpPhone(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold block mb-1">Department</label>
                <select
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                  value={empDepartment}
                  onChange={(e) => setEmpDepartment(e.target.value)}
                >
                  <option value="Operations">Operations</option>
                  <option value="Finance">Finance</option>
                  <option value="Logistics & Dispatch">Logistics & Dispatch</option>
                  <option value="Customer Support">Customer Support</option>
                  <option value="Compliance & Audit">Compliance & Audit</option>
                  <option value="Field Logistics">Field Logistics</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Assigned Role</label>
                <select
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                  value={empRoleId}
                  onChange={(e) => setEmpRoleId(e.target.value)}
                >
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="font-semibold block mb-1">Designation Title</label>
              <input
                type="text"
                className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                placeholder="e.g. Senior Dispatch Controller"
                value={empDesignation}
                onChange={(e) => setEmpDesignation(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEmployeeModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSaveEmployee}>Save Employee</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
